const fs = require("fs");
const os = require("os");
const path = require("path");

// The size of a converted file, without allocating hours of audio.
let mockWav;
jest.mock("wavefile", () => ({
  WaveFile: jest.fn().mockImplementation(() => mockWav),
}));

const { FFMPEGWrapper } = require("../../../../utils/WhisperProviders/ffmpeg");
const {
  LocalWhisper,
} = require("../../../../utils/WhisperProviders/localWhisper");

// What ffmpeg produces for Whisper: 16 kHz mono 32-bit float.
function convertedWav(seconds) {
  const sampleRate = 16000;
  const blockAlign = 4;
  return {
    fmt: { sampleRate, blockAlign, numChannels: 1, bitsPerSample: 32 },
    data: { samples: { length: seconds * sampleRate * blockAlign } },
    toBitDepth: jest.fn(),
    toSampleRate: jest.fn(),
    getSamples: () => new Float32Array(sampleRate * Math.min(seconds, 1)),
  };
}

describe("LocalWhisper.transcribe", () => {
  let tmpDir;
  let transcriber;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "local-whisper-"));
    process.env.STORAGE_DIR = tmpDir;
    transcriber = jest.fn().mockResolvedValue({ text: "hello" });
    jest.spyOn(LocalWhisper.prototype, "client").mockResolvedValue(transcriber);
    jest
      .spyOn(FFMPEGWrapper.prototype, "convertAudioToWav")
      .mockImplementation(async (_input, output) => {
        fs.writeFileSync(output, "");
        return true;
      });
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.STORAGE_DIR;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("rejects audio longer than 4 hours and says why", async () => {
    mockWav = convertedWav(4 * 60 * 60 + 1);
    const whisper = new LocalWhisper({ options: {} });
    const result = await whisper.transcribe("/tmp/in.mp3", "in.mp3");

    expect(transcriber).not.toHaveBeenCalled();
    expect(result).toEqual({
      content: null,
      error:
        "Invalid audio file: Audio file duration exceeds maximum limit of 4 hours.",
    });
  });

  it("transcribes audio within the limit", async () => {
    mockWav = convertedWav(60 * 60);
    const whisper = new LocalWhisper({ options: {} });
    const result = await whisper.transcribe("/tmp/in.mp3", "in.mp3");

    expect(transcriber).toHaveBeenCalled();
    expect(result).toEqual({ content: "hello", error: null });
  });
});
