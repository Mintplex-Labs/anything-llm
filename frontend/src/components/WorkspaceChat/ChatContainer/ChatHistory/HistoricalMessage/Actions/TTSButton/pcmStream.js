/**
 * Play a stream of raw 16-bit mono PCM as it arrives, scheduling each chunk
 * right after the one before it.
 * @param {Object} options
 * @param {AudioContext} options.context - created during the click, so the browser lets it play
 * @param {ReadableStream<Uint8Array>} options.stream
 * @param {number} options.sampleRate
 * @param {AbortSignal} [options.signal] - stops waiting for the stream and the playback
 * @param {() => void} [options.onStart] - called when the first audio is scheduled
 * @returns {Promise<Blob>} the whole clip as a WAV file, once it has finished playing
 */
export default async function playPcmStream({
  context,
  stream,
  sampleRate,
  signal,
  onStart,
}) {
  const aborted = new Promise((_, reject) => {
    const abort = () => reject(new DOMException("Aborted", "AbortError"));
    if (signal?.aborted) abort();
    signal?.addEventListener("abort", abort, { once: true });
  });
  aborted.catch(() => {});

  const reader = stream.getReader();
  const chunks = [];
  let leftover = null;
  let playAt = 0;
  let lastSource = null;

  while (true) {
    const { value, done } = await Promise.race([reader.read(), aborted]);
    if (done) break;

    // A 16-bit sample can be split across two network chunks.
    let bytes = value;
    if (leftover) {
      bytes = new Uint8Array(leftover.length + value.length);
      bytes.set(leftover);
      bytes.set(value, leftover.length);
    }
    const usable = bytes.length - (bytes.length % 2);
    leftover = usable < bytes.length ? bytes.slice(usable) : null;
    if (!usable) continue;

    const pcm = bytes.slice(0, usable);
    chunks.push(pcm);
    const samples = new Int16Array(pcm.buffer);
    const buffer = context.createBuffer(1, samples.length, sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i] / 32768;

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    if (!lastSource) onStart?.();
    playAt = Math.max(playAt, context.currentTime + 0.05);
    source.start(playAt);
    playAt += buffer.duration;
    lastSource = source;
  }

  if (lastSource)
    await Promise.race([
      new Promise((resolve) => lastSource.addEventListener("ended", resolve)),
      aborted,
    ]);
  return toWav(chunks, sampleRate);
}

function toWav(chunks, sampleRate) {
  const length = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const header = new DataView(new ArrayBuffer(44));
  const text = (offset, value) =>
    [...value].forEach((c, i) => header.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  header.setUint32(4, 36 + length, true);
  text(8, "WAVEfmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  text(36, "data");
  header.setUint32(40, length, true);
  return new Blob([header, ...chunks], { type: "audio/wav" });
}
