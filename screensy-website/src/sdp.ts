/**
 * Asks for stereo sound in an answer. Opus is always announced with two channels, but browsers only send both when the
 * receiver says that it wants them ("stereo=1", RFC 7587), and Chrome does not say so by itself.
 */
export const withStereo = (sdp: string): string => {
  const payloadTypes = [...sdp.matchAll(/^a=rtpmap:(\d+) opus\/48000\/2/gim)].map((match) => match[1]);

  return payloadTypes.reduce(
    (result, payloadType) =>
      result.replace(new RegExp(`^(a=fmtp:${payloadType} )(?!.*\\bstereo=)`, "m"), "$1stereo=1;"),
    sdp,
  );
};
