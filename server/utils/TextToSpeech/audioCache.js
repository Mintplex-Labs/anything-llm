/**
 * Disk cache for chat text-to-speech audio. Files are written flat as
 * `tts-cache/tts-<uuid><ext>` and referenced from the chat's response as
 * `ttsAudio: { key, filename }`, where the key hashes the provider, model,
 * voice and spoken text. Files no active chat references are removed by the
 * `cleanup-tts-audio` job.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  WAV_HEADER_BYTES,
  getAudioFileInfo,
  mimeFromExtension,
  wavHeader,
} = require("./audioFormat");

const TTS_AUDIO_FILENAME_PATTERN =
  /^tts-[a-f0-9-]{36}\.(flac|m4a|mp3|ogg|wav|webm)$/;

const ttsCachePath =
  process.env.NODE_ENV === "development"
    ? path.resolve(__dirname, `../../storage/tts-cache`)
    : path.resolve(process.env.STORAGE_DIR, `tts-cache`);

/**
 * @typedef {Object} TTSAudioReference
 * @property {string} key
 * @property {string} filename
 */

const TTSAudioCache = {
  /**
   * @param {{cacheKey: string}} provider
   * @param {string} text
   * @returns {string}
   */
  key: function (provider, text) {
    return crypto
      .createHash("sha256")
      .update(JSON.stringify([provider.cacheKey, text]))
      .digest("hex");
  },

  /**
   * @param {TTSAudioReference|undefined} ttsAudio - Reference stored on the chat response.
   * @param {string} key - Key the audio must have been generated with.
   * @returns {{filepath: string, mime: string}|null}
   */
  get: function (ttsAudio, key) {
    if (ttsAudio?.key !== key) return null;
    if (!TTS_AUDIO_FILENAME_PATTERN.test(ttsAudio.filename)) return null;

    const filepath = path.resolve(ttsCachePath, ttsAudio.filename);
    if (!fs.existsSync(filepath)) return null;
    return { filepath, mime: mimeFromExtension(path.extname(filepath)) };
  },

  /**
   * @param {string} key
   * @param {Buffer} buffer
   * @returns {Promise<TTSAudioReference>}
   */
  set: async function (key, buffer) {
    const { extension } = getAudioFileInfo(buffer);
    const filename = `tts-${crypto.randomUUID()}${extension}`;
    await fs.promises.mkdir(ttsCachePath, { recursive: true });
    await fs.promises.writeFile(path.resolve(ttsCachePath, filename), buffer);
    return { key, filename };
  },

  /**
   * Writes streamed 16-bit mono PCM to a WAV file as it arrives, so the audio
   * is never held in memory. Caching is best effort: a failed write never
   * throws, save() just resolves to null. A file that is never saved has no
   * chat reference, so the `cleanup-tts-audio` job removes it.
   * @param {string} key
   * @param {number} sampleRate
   * @returns {{write: (pcm: Buffer) => void, save: () => Promise<TTSAudioReference|null>, discard: () => Promise<void>}}
   */
  wavWriter: function (key, sampleRate) {
    const filename = `tts-${crypto.randomUUID()}.wav`;
    const filepath = path.resolve(ttsCachePath, filename);
    let stream = null;
    let pcmLength = 0;
    let failed = false;

    const fail = (error) => {
      if (!failed)
        console.error("Error caching the TTS audio:", error?.message);
      failed = true;
    };
    const close = () =>
      new Promise((resolve) => {
        if (!stream || stream.closed) return resolve();
        stream.once("close", resolve);
        stream.end();
      });
    const discard = async () => {
      await close();
      await fs.promises.rm(filepath, { force: true }).catch(() => {});
    };

    return {
      write: (pcm) => {
        if (failed) return;
        try {
          if (!stream) {
            fs.mkdirSync(ttsCachePath, { recursive: true });
            stream = fs.createWriteStream(filepath);
            stream.on("error", fail);
            // Placeholder, the real header is written once the length is known.
            stream.write(Buffer.alloc(WAV_HEADER_BYTES));
          }
          stream.write(pcm);
          pcmLength += pcm.length;
        } catch (error) {
          fail(error);
        }
      },
      save: async () => {
        await close();
        if (!failed && pcmLength > 0) {
          try {
            const file = await fs.promises.open(filepath, "r+");
            try {
              await file.write(wavHeader(pcmLength, sampleRate), 0, null, 0);
            } finally {
              await file.close();
            }
            return { key, filename };
          } catch (error) {
            fail(error);
          }
        }
        await discard();
        return null;
      },
      discard,
    };
  },
};

module.exports = { TTSAudioCache, ttsCachePath, TTS_AUDIO_FILENAME_PATTERN };
