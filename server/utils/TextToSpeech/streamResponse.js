/**
 * Stream a provider's audio to the client as raw PCM while it is generated,
 * so playback can start before the whole reply has been spoken.
 * The sample rate goes in the Content-Type, e.g. "audio/pcm;rate=24000".
 * @param {{ttsStream: Function, sampleRate: number}} provider
 * @param {string} text
 * @param {import("express").Response} response
 * @param {(pcm: Buffer) => void} [onChunk] - also receives each piece of audio
 * @returns {Promise<boolean>} true if all of the audio was sent
 */
async function streamTTSResponse(provider, text, response, onChunk = null) {
  const controller = new AbortController();
  let sent = false;
  const onClose = () => {
    if (!response.writableFinished) controller.abort();
  };
  response.on("close", onClose);

  try {
    await provider.ttsStream(text, {
      signal: controller.signal,
      onChunk: (pcm) => {
        if (!response.headersSent)
          response.writeHead(200, {
            "Content-Type": `audio/pcm;rate=${provider.sampleRate}`,
            "Cache-Control": "no-cache",
          });
        sent = true;
        response.write(pcm);
        onChunk?.(pcm);
      },
    });
  } catch (error) {
    if (controller.signal.aborted) return false;
    console.error("Error streaming the TTS response:", error);
    if (!response.headersSent)
      response.status(500).json({ message: "TTS could not be completed" });
    else response.end();
    return false;
  } finally {
    response.off("close", onClose);
  }

  if (!sent) {
    response.sendStatus(204).end();
    return false;
  }
  response.end();
  return true;
}

module.exports = { streamTTSResponse };
