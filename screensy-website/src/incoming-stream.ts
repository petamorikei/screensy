import type { MessageSignalFromServer } from "screensy-protocol";
import { PeerLink } from "./peer-link.ts";
import { withStereo } from "./sdp.ts";
import type { MessageSender } from "./signaling.ts";

/**
 * How long a connection may take, at first or after it failed, before the page says that there is no path. It keeps
 * trying: without a remote candidate that answers, the browser may never report a failure.
 */
const CONNECT_TIMEOUT_MS = 15_000;

/**
 * Whether the media can arrive: "unreachable" after CONNECT_TIMEOUT_MS without a connection
 */
export type IncomingPath = "connecting" | "connected" | "unreachable";

/**
 * A screen that another participant presents to this client, or their part of the call.
 */
export class IncomingStream {
  public readonly streamId: string;
  public readonly presenterId: string;
  public readonly presenterConnection: string;
  public mediaStream: MediaStream | null = null;
  /**
   * The stream arrived, or its path changed
   */
  public onchange: (() => void) | null = null;

  private currentPath: IncomingPath = "connecting";
  private connectTimer: number | null = null;

  private readonly link: PeerLink;
  private readonly sendMessage: MessageSender;
  private readonly stereo: boolean;

  get connection(): RTCPeerConnection {
    return this.link.connection;
  }

  get path(): IncomingPath {
    return this.currentPath;
  }

  /**
   * @param stereo Whether to ask for stereo sound: for the sound of a screen, not for a voice
   */
  constructor(
    streamId: string,
    presenterId: string,
    presenterConnection: string,
    rtcConfig: RTCConfiguration,
    sendMessage: MessageSender,
    stereo: boolean,
  ) {
    this.streamId = streamId;
    this.presenterId = presenterId;
    this.presenterConnection = presenterConnection;
    this.sendMessage = sendMessage;
    this.stereo = stereo;
    this.link = new PeerLink(rtcConfig);

    this.link.connection.ontrack = (event: RTCTrackEvent) => {
      this.mediaStream = event.streams[0] ?? new MediaStream([event.track]);
      this.onchange?.();
    };

    this.awaitConnection();
    this.link.connection.onconnectionstatechange = () => {
      switch (this.link.connection.connectionState) {
        case "connected":
          this.clearConnectTimer();
          this.setPath("connected");
          break;
        case "failed":
          // The sender looks for a new path
          if (this.currentPath === "connected") {
            this.setPath("connecting");
            this.awaitConnection();
          }

          break;
      }
    };

    this.link.connection.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
      if (event.candidate == null) {
        return;
      }

      this.sendMessage({
        type: "signal",
        to: presenterId,
        toConnection: presenterConnection,
        streamId,
        kind: "candidate",
        message: event.candidate.toJSON(),
      });
    };
  }

  /**
   * Handles an offer or an ICE candidate. A later offer on the same connection renegotiates it, for example to find a
   * new path.
   */
  async handleSignal(message: MessageSignalFromServer): Promise<void> {
    const connection = this.link.connection;

    switch (message.kind) {
      case "offer": {
        await this.link.setRemoteDescription(message.message);
        const answer = await connection.createAnswer();

        try {
          await connection.setLocalDescription(
            this.stereo && answer.sdp != null ? { type: answer.type, sdp: withStereo(answer.sdp) } : answer,
          );
        } catch {
          // A browser may refuse a changed description: mono, then
          await connection.setLocalDescription(answer);
        }

        const localDescription = connection.localDescription;

        if (localDescription == null) {
          return;
        }

        this.sendMessage({
          type: "signal",
          to: this.presenterId,
          toConnection: this.presenterConnection,
          streamId: this.streamId,
          kind: "answer",
          message: localDescription.toJSON(),
        });
        break;
      }
      case "candidate":
        await this.link.addIceCandidate(message.message);
        break;
    }
  }

  close(): void {
    this.clearConnectTimer();
    this.link.close();
  }

  private setPath(path: IncomingPath): void {
    if (path !== this.currentPath) {
      this.currentPath = path;
      this.onchange?.();
    }
  }

  private awaitConnection(): void {
    this.clearConnectTimer();
    this.connectTimer = window.setTimeout(() => this.setPath("unreachable"), CONNECT_TIMEOUT_MS);
  }

  private clearConnectTimer(): void {
    if (this.connectTimer != null) {
      window.clearTimeout(this.connectTimer);
      this.connectTimer = null;
    }
  }
}
