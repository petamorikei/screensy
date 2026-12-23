import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./components/App.tsx";
import { RoomController } from "./room-controller.ts";
import { generateRoomName } from "./room-name.ts";
import { store, unsupportedAtom } from "./state/atoms.ts";
import type { UnsupportedId } from "./state/views.ts";

/**
 * What the browser lacks of what screensy needs, or null
 */
const missingSupport = (): UnsupportedId | null => {
  if (!("WebSocket" in window)) {
    return "websocket";
  }

  if (!("mediaDevices" in navigator)) {
    return "mediastream";
  }

  if (!("RTCPeerConnection" in window)) {
    return "webrtc";
  }

  return null;
};

/**
 * Keeps a file that is dropped outside the chat from opening in place of the room. The chat takes the files dropped on
 * it first, and marks the event.
 */
const ignoreDroppedFiles = (event: DragEvent): void => {
  if (event.defaultPrevented || !event.dataTransfer?.types.includes("Files")) {
    return;
  }

  event.preventDefault();

  if (event.type === "dragover") {
    event.dataTransfer.dropEffect = "none";
  }
};

const main = (): void => {
  let isCreator = false;

  if (window.location.hash === "" || window.location.hash === "#") {
    // Put the user in a new room. replaceState does not fire "hashchange", so the page does not reload.
    history.replaceState(null, "", `#${generateRoomName()}`);
    isCreator = true;
  }

  window.addEventListener("dragover", ignoreDroppedFiles);
  window.addEventListener("drop", ignoreDroppedFiles);

  // If the user manually changes the hash, force a reload
  window.onhashchange = () => {
    location.reload();
  };

  const missing = missingSupport();
  const controller = missing == null ? new RoomController(window.location.hash.substring(1), isCreator) : null;

  if (missing != null) {
    store.set(unsupportedAtom, missing);
  }

  const root = document.getElementById("root");

  if (root == null) {
    throw new Error("The page has no #root.");
  }

  createRoot(root).render(
    <StrictMode>
      <App controller={controller} />
    </StrictMode>,
  );

  if (controller != null) {
    // Not "beforeunload", which also comes when the page then stays, for example for a link that starts a download
    window.addEventListener("pagehide", () => controller.close());
    // A closed controller does not start again. A reload keeps the seat and the chat, like any other reload.
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        location.reload();
      }
    });
    controller.start();
  }
};

window.addEventListener("DOMContentLoaded", main);
