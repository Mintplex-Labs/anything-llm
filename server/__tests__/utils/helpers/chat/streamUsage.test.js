/* eslint-env jest */
const {
  handleDefaultStreamResponseV2,
} = require("../../../../utils/helpers/chat/responses");
const {
  GenericOpenAiLLM,
} = require("../../../../utils/AiProviders/genericOpenAi");

const ORIGINAL_ENV = process.env;
beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    GENERIC_OPEN_AI_BASE_PATH: "http://localhost:8000/v1",
    GENERIC_OPEN_AI_MODEL_PREF: "test-model",
    GENERIC_OPEN_AI_REPORT_USAGE: "true",
  };
});
afterEach(() => {
  process.env = ORIGINAL_ENV;
});

const content = (text) => ({
  choices: [{ index: 0, delta: { content: text }, finish_reason: null }],
});
const finish = { choices: [{ index: 0, delta: {}, finish_reason: "stop" }] };
// With stream_options.include_usage, OpenAI-spec servers (OpenAI, vLLM,
// llama.cpp, LocalAI) send usage in one more chunk after the finish_reason
// chunk, with an empty choices array.
const usageOnly = {
  choices: [],
  usage: { prompt_tokens: 12, completion_tokens: 57, total_tokens: 69 },
};

function fakeStream(chunks) {
  return {
    endMeasurement: jest.fn(),
    async *[Symbol.asyncIterator]() {
      yield* chunks;
    },
  };
}

function fakeResponse() {
  const frames = [];
  return {
    frames,
    write: (data) =>
      frames.push(JSON.parse(String(data).replace(/^data: /, ""))),
    on: jest.fn(),
    removeListener: jest.fn(),
  };
}

describe("stream handlers read the usage chunk sent after finish_reason", () => {
  it("handleDefaultStreamResponseV2 records the reported usage", async () => {
    const stream = fakeStream([
      content("Hel"),
      content("lo"),
      finish,
      usageOnly,
    ]);
    const response = fakeResponse();
    const text = await handleDefaultStreamResponseV2(response, stream, {
      uuid: "u",
    });

    expect(text).toBe("Hello");
    expect(stream.endMeasurement).toHaveBeenCalledTimes(1);
    expect(stream.endMeasurement.mock.calls[0][0]).toMatchObject({
      prompt_tokens: 12,
      completion_tokens: 57,
    });
    const closing = response.frames.filter((f) => f.close);
    expect(closing).toHaveLength(1);
  });

  it("GenericOpenAiLLM.handleStream records the reported usage", async () => {
    const llm = new GenericOpenAiLLM();
    const stream = fakeStream([content("Hi"), finish, usageOnly]);
    const response = fakeResponse();
    const text = await llm.handleStream(response, stream, { uuid: "u" });

    expect(text).toBe("Hi");
    expect(stream.endMeasurement.mock.calls[0][0]).toMatchObject({
      prompt_tokens: 12,
      completion_tokens: 57,
    });
  });

  it("still closes the stream when no usage chunk follows", async () => {
    const stream = fakeStream([content("Hi"), finish]);
    const response = fakeResponse();
    const text = await handleDefaultStreamResponseV2(response, stream, {
      uuid: "u",
    });

    expect(text).toBe("Hi");
    expect(response.frames.filter((f) => f.close)).toHaveLength(1);
    expect(stream.endMeasurement.mock.calls[0][0].completion_tokens).toBe(1);
  });

  it("keeps usage that arrives on the finish_reason chunk itself", async () => {
    const stream = fakeStream([
      content("Hi"),
      { ...finish, usage: { prompt_tokens: 3, completion_tokens: 4 } },
    ]);
    await handleDefaultStreamResponseV2(fakeResponse(), stream, { uuid: "u" });
    expect(stream.endMeasurement.mock.calls[0][0]).toMatchObject({
      prompt_tokens: 3,
      completion_tokens: 4,
    });
  });
});
