/* eslint-env jest */

/**
 * Tests for the OpenAI speech-to-text default model in
 * server/utils/SpeechToText/openAi/index.js (OpenAiSTT).
 *
 * whisper-1 shuts down on 2027-02-26
 * (https://developers.openai.com/api/docs/deprecations); the default when
 * STT_OPEN_AI_MODEL is unset must be gpt-transcribe, OpenAI's recommended
 * replacement for /v1/audio/transcriptions.
 *
 * Related issue: https://github.com/Mintplex-Labs/anything-llm/issues/7493
 */

jest.mock(
  "openai",
  () => ({
    OpenAI: jest.fn().mockImplementation(() => ({})),
    toFile: jest.fn(),
  }),
  { virtual: true }
);

describe("OpenAiSTT default model - utils/SpeechToText/openAi/index.js", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...ORIGINAL_ENV, OPEN_AI_KEY: "test-key" };
    delete process.env.STT_OPEN_AI_MODEL;
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  test("defaults to gpt-transcribe when STT_OPEN_AI_MODEL is unset", () => {
    const { OpenAiSTT } = require("../../../utils/SpeechToText/openAi");
    expect(new OpenAiSTT().model).toBe("gpt-transcribe");
  });

  test("still honors an explicitly set STT_OPEN_AI_MODEL", () => {
    process.env.STT_OPEN_AI_MODEL = "my-custom-stt-model";
    const { OpenAiSTT } = require("../../../utils/SpeechToText/openAi");
    expect(new OpenAiSTT().model).toBe("my-custom-stt-model");
  });

  test("throws when no OpenAI key is set", () => {
    delete process.env.OPEN_AI_KEY;
    const { OpenAiSTT } = require("../../../utils/SpeechToText/openAi");
    expect(() => new OpenAiSTT()).toThrow("No OpenAI API key was set.");
  });
});
