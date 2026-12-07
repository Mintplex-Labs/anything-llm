const { pcmToWav } = require("./audioFormat");

/**
 * Stream a provider's audio to the client as raw PCM while it is generated,
 * so playback can start before the whole reply has been spoken.
 * The sample rate goes in the Content-Type, e.g. "audio/pcm;rate=24000".
 * @param {{ttsStream: Function, sampleRate: number}} provider
 * @param {string} text
 * @param {import("express").Response} response
 * @returns {Promise<Buffer|null>} the full audio as WAV, or null if it did not finish
 */
async function streamTTSResponse(provider, text, response) {
  const controller = new AbortController();
  const chunks = [];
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
        chunks.push(pcm);
        response.write(pcm);
      },
    });
  } catch (error) {
    if (controller.signal.aborted) return null;
    console.error("Error streaming the TTS response:", error);
    if (!response.headersSent)
      response.status(500).json({ message: "TTS could not be completed" });
    else response.end();
    return null;
  } finally {
    response.off("close", onClose);
  }

  if (!chunks.length) {
    response.sendStatus(204).end();
    return null;
  }
  response.end();
  return pcmToWav(Buffer.concat(chunks), provider.sampleRate);
}

module.exports = { streamTTSResponse };
