/* eslint-env jest */

/**
 * Tests for the OpenAI transcription default model in
 * collector/utils/WhisperProviders/OpenAiWhisper.js (OpenAiWhisper).
 *
 * whisper-1 shuts down on 2027-02-26
 * (https://developers.openai.com/api/docs/deprecations); the hardcoded
 * model must be gpt-transcribe, OpenAI's recommended replacement for
 * /v1/audio/transcriptions.
 *
 * Related issue: https://github.com/Mintplex-Labs/anything-llm/issues/7493
 */

jest.mock(
  "openai",
  () => ({
    OpenAI: jest.fn().mockImplementation(() => ({})),
  }),
  { virtual: true }
);

describe("OpenAiWhisper default model - utils/WhisperProviders/OpenAiWhisper.js", () => {
  beforeEach(() => {
    jest.resetModules();
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("defaults to gpt-transcribe", () => {
    const {
      OpenAiWhisper,
    } = require("../utils/WhisperProviders/OpenAiWhisper");
    const whisper = new OpenAiWhisper({ options: { openAiKey: "test-key" } });
    expect(whisper.model).toBe("gpt-transcribe");
  });

  test("throws when no OpenAI key is set", () => {
    const {
      OpenAiWhisper,
    } = require("../utils/WhisperProviders/OpenAiWhisper");
    expect(() => new OpenAiWhisper({ options: {} })).toThrow(
      "No OpenAI API key was set."
    );
  });
});
