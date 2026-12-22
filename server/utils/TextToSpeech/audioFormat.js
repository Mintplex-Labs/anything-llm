const AUDIO_FORMATS = {
  flac: { mime: "audio/flac", extension: ".flac" },
  m4a: { mime: "audio/mp4", extension: ".m4a" },
  mp3: { mime: "audio/mpeg", extension: ".mp3" },
  ogg: { mime: "audio/ogg", extension: ".ogg" },
  wav: { mime: "audio/wav", extension: ".wav" },
  webm: { mime: "audio/webm", extension: ".webm" },
};

/**
 * Detect the container of an audio buffer from its file signature.
 * Defaults to MP3 to preserve the existing behavior for unknown data.
 * @param {Buffer} buffer
 * @returns {{mime: string, extension: string}}
 */
function getAudioFileInfo(buffer) {
  if (!Buffer.isBuffer(buffer)) return AUDIO_FORMATS.mp3;

  const signature = (start, end) => buffer.toString("ascii", start, end);

  if (
    buffer.length >= 12 &&
    ["RIFF", "RF64"].includes(signature(0, 4)) &&
    signature(8, 12) === "WAVE"
  )
    return AUDIO_FORMATS.wav;
  if (buffer.length >= 4 && signature(0, 4) === "OggS")
    return AUDIO_FORMATS.ogg;
  if (buffer.length >= 4 && signature(0, 4) === "fLaC")
    return AUDIO_FORMATS.flac;
  if (buffer.length >= 8 && signature(4, 8) === "ftyp")
    return AUDIO_FORMATS.m4a;
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  )
    return AUDIO_FORMATS.webm;
  if (
    (buffer.length >= 3 && signature(0, 3) === "ID3") ||
    (buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)
  )
    return AUDIO_FORMATS.mp3;

  return AUDIO_FORMATS.mp3;
}

const WAV_HEADER_BYTES = 44;

/**
 * Build the WAV header for 16-bit mono PCM of the given byte length.
 * @param {number} pcmLength
 * @param {number} sampleRate
 * @returns {Buffer}
 */
function wavHeader(pcmLength, sampleRate) {
  const header = Buffer.alloc(WAV_HEADER_BYTES);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmLength, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmLength, 40);
  return header;
}

/**
 * Wrap raw 16-bit mono PCM in a WAV header so it can be played back.
 * @param {Buffer} pcm
 * @param {number} sampleRate
 * @returns {Buffer}
 */
function pcmToWav(pcm, sampleRate) {
  return Buffer.concat([wavHeader(pcm.length, sampleRate), pcm]);
}

/**
 * @param {string} extension - With leading dot, e.g. ".wav".
 * @returns {string} Mime type, MP3 when unknown.
 */
function mimeFromExtension(extension) {
  const format = Object.values(AUDIO_FORMATS).find(
    (format) => format.extension === extension
  );
  return (format ?? AUDIO_FORMATS.mp3).mime;
}

module.exports = {
  WAV_HEADER_BYTES,
  getAudioFileInfo,
  wavHeader,
  pcmToWav,
  mimeFromExtension,
};
