/* eslint-env jest */
const { OpenAiTTS } = require("../../../utils/TextToSpeech/openAi");
const {
  streamTTSResponse,
} = require("../../../utils/TextToSpeech/streamResponse");
const { EventEmitter } = require("events");

describe("OpenAiTTS response.done status handling", () => {
  const originalWebSocket = global.WebSocket;
  const originalApiKey = process.env.TTS_OPEN_AI_KEY;
  let lastSocket;
  let queuedEvents;

  class MockWebSocket extends EventTarget {
    constructor() {
      super();
      this.closed = false;
      lastSocket = this;
      queueMicrotask(() => {
        for (const event of queuedEvents) {
          this.dispatchEvent(
            new MessageEvent("message", { data: JSON.stringify(event) })
          );
        }
      });
    }
    send() {}
    close() {
      this.closed = true;
      this.dispatchEvent(new Event("close"));
    }
  }

  function makeMockResponse() {
    const response = new EventEmitter();
    response.writableFinished = false;
    response.headersSent = false;
    response.writeHead = jest.fn(() => {
      response.headersSent = true;
    });
    response.write = jest.fn();
    response.end = jest.fn();
    response.status = jest.fn().mockReturnThis();
    response.json = jest.fn().mockReturnThis();
    response.sendStatus = jest.fn().mockReturnThis();
    return response;
  }

  beforeEach(() => {
    process.env.TTS_OPEN_AI_KEY = "test-key";
    lastSocket = null;
    queuedEvents = [];
    global.WebSocket = MockWebSocket;
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    global.WebSocket = originalWebSocket;
    if (originalApiKey === undefined) delete process.env.TTS_OPEN_AI_KEY;
    else process.env.TTS_OPEN_AI_KEY = originalApiKey;
    jest.restoreAllMocks();
  });

  test.each([
    [
      "cancelled",
      {
        id: "r",
        status: "cancelled",
        status_details: { reason: "turn_detected" },
      },
      "cancelled",
    ],
    ["incomplete", { id: "r", status: "incomplete" }, "incomplete"],
    ["failed", { id: "r", status: "failed" }, "failed"],
    ["omitted status", { id: "r" }, "unknown"],
    ["null status", { id: "r", status: null }, "unknown"],
    ["empty status", { id: "r", status: "" }, "unknown"],
    ["missing response", undefined, "unknown"],
  ])(
    "ttsBuffer returns null and ttsStream rejects on response.done with %s",
    async (_caseName, doneResponse, expectedLabel) => {
      const doneEvent =
        doneResponse === undefined
          ? { type: "response.done" }
          : { type: "response.done", response: doneResponse };
      queuedEvents = [
        {
          type: "response.output_audio.delta",
          response_id: "r",
          delta: "AAECAw==",
        },
        doneEvent,
      ];

      const tts = new OpenAiTTS();
      await expect(tts.ttsBuffer("test")).resolves.toBeNull();
      expect(lastSocket.closed).toBe(true);
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining(`Response ended as ${expectedLabel}`),
        doneResponse?.status_details
      );

      const chunks = [];
      await expect(
        tts.ttsStream("test", { onChunk: (pcm) => chunks.push(pcm) })
      ).rejects.toThrow(
        `Response ended as ${expectedLabel} before the audio was done.`
      );
      expect(chunks).toHaveLength(1);
      expect(lastSocket.closed).toBe(true);
    }
  );

  test("ttsBuffer returns a WAV buffer when response.done status is completed", async () => {
    queuedEvents = [
      {
        type: "response.output_audio.delta",
        response_id: "r",
        delta: "AAECAw==",
      },
      { type: "response.done", response: { id: "r", status: "completed" } },
    ];

    const tts = new OpenAiTTS();
    const buffer = await tts.ttsBuffer("test");
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBe(48);
    expect(buffer.toString("ascii", 0, 4)).toBe("RIFF");
    expect(lastSocket.closed).toBe(true);
  });

  test("streamTTSResponse returns false and ends the stream after partial audio on cancelled response", async () => {
    queuedEvents = [
      {
        type: "response.output_audio.delta",
        response_id: "r",
        delta: "AAECAw==",
      },
      { type: "response.done", response: { id: "r", status: "cancelled" } },
    ];

    const response = makeMockResponse();
    const onChunk = jest.fn();

    const ok = await streamTTSResponse(
      new OpenAiTTS(),
      "test",
      response,
      onChunk
    );
    expect(ok).toBe(false);
    expect(lastSocket.closed).toBe(true);
    expect(response.writeHead).toHaveBeenCalledTimes(1);
    expect(response.writeHead).toHaveBeenCalledWith(200, {
      "Content-Type": "audio/pcm;rate=24000",
      "Cache-Control": "no-cache",
    });
    expect(response.write).toHaveBeenCalledTimes(1);
    expect(onChunk).toHaveBeenCalledTimes(1);
    expect(onChunk).toHaveBeenCalledWith(Buffer.from("AAECAw==", "base64"));
    expect(response.end).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });

  test("streamTTSResponse sends 500 and returns false when cancelled response emits no audio", async () => {
    queuedEvents = [
      { type: "response.done", response: { id: "r", status: "cancelled" } },
    ];

    const response = makeMockResponse();
    const onChunk = jest.fn();

    const ok = await streamTTSResponse(
      new OpenAiTTS(),
      "test",
      response,
      onChunk
    );
    expect(ok).toBe(false);
    expect(lastSocket.closed).toBe(true);
    expect(response.writeHead).not.toHaveBeenCalled();
    expect(response.write).not.toHaveBeenCalled();
    expect(onChunk).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      message: "TTS could not be completed",
    });
    expect(response.sendStatus).not.toHaveBeenCalled();
  });
});
