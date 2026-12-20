/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const mockHotdir = fs.mkdtempSync(
  path.join(os.tmpdir(), "anythingllm-telegram-media-")
);
const mockOnline = jest.fn();
const mockParseDocument = jest.fn();

jest.mock("../../../utils/files", () => ({ hotdirPath: mockHotdir }));
jest.mock("../../../utils/collectorApi", () => ({
  CollectorApi: jest.fn().mockImplementation(() => ({
    online: mockOnline,
    parseDocument: mockParseDocument,
  })),
}));
jest.mock("../../../utils/TextToSpeech/audioFormat", () => ({
  getAudioFileInfo: jest.fn(),
}));
jest.mock("../../../utils/TextToSpeech/messageToSpeech", () => ({
  messageToSpeech: jest.fn(),
}));

const {
  transcribeAudio,
  documentToText,
} = require("../../../utils/telegramBot/utils/media");

function hotdirFiles() {
  return fs.readdirSync(mockHotdir);
}

beforeEach(() => {
  jest.clearAllMocks();
  for (const file of hotdirFiles()) fs.rmSync(path.join(mockHotdir, file));
});

afterAll(() => {
  fs.rmSync(mockHotdir, { recursive: true, force: true });
});

describe("documentToText", () => {
  test("throws and writes nothing to the hotdir when the collector is offline", async () => {
    mockOnline.mockResolvedValue(false);

    await expect(
      documentToText(Buffer.from("hello"), "notes.txt")
    ).rejects.toThrow("collector service is offline");
    expect(hotdirFiles()).toEqual([]);
    expect(mockParseDocument).not.toHaveBeenCalled();
  });

  test("writes the file to the hotdir and parses it when the collector is online", async () => {
    mockOnline.mockResolvedValue(true);
    mockParseDocument.mockImplementation(async (filename) => {
      expect(fs.readFileSync(path.join(mockHotdir, filename), "utf8")).toBe(
        "hello"
      );
      return { success: true, documents: [{ pageContent: "hello" }] };
    });

    const result = await documentToText(Buffer.from("hello"), "notes.txt");
    expect(result).toEqual({ text: "hello", filename: "notes.txt" });
    expect(mockParseDocument).toHaveBeenCalledTimes(1);
    expect(mockParseDocument.mock.calls[0][0]).toMatch(
      /^telegram-doc-\d+-notes\.txt$/
    );
  });
});

describe("transcribeAudio", () => {
  test("throws and writes nothing to the hotdir when the collector is offline", async () => {
    mockOnline.mockResolvedValue(false);

    await expect(
      transcribeAudio(Buffer.from("audio"), "audio/ogg")
    ).rejects.toThrow("collector service is offline");
    expect(hotdirFiles()).toEqual([]);
    expect(mockParseDocument).not.toHaveBeenCalled();
  });

  test("writes the file to the hotdir and parses it when the collector is online", async () => {
    mockOnline.mockResolvedValue(true);
    mockParseDocument.mockImplementation(async (filename) => {
      expect(fs.existsSync(path.join(mockHotdir, filename))).toBe(true);
      return { success: true, documents: [{ pageContent: "transcript" }] };
    });

    const text = await transcribeAudio(Buffer.from("audio"), "audio/ogg");
    expect(text).toBe("transcript");
    expect(mockParseDocument).toHaveBeenCalledTimes(1);
    expect(mockParseDocument.mock.calls[0][0]).toMatch(
      /^telegram-voice-\d+\.ogg$/
    );
  });
});
