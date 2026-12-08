/* eslint-env jest */

/**
 * Tests for the OpenAI speech-to-text model list in
 * server/utils/helpers/customModels.js (openAiSttModels).
 *
 * whisper-1, gpt-4o-transcribe and gpt-4o-mini-transcribe shut down on
 * 2027-02-26 (https://developers.openai.com/api/docs/deprecations) and
 * OpenAI's recommended replacement is gpt-transcribe, so the offline
 * fallback must list gpt-transcribe and none of the deprecated models.
 *
 * Related issue: https://github.com/Mintplex-Labs/anything-llm/issues/7493
 */

const mockList = jest.fn();
jest.mock(
  "openai",
  () => ({
    OpenAI: jest.fn().mockImplementation(() => ({
      models: { list: (...args) => mockList(...args) },
    })),
  }),
  { virtual: true }
);

describe("openAiSttModels via getCustomModels - helpers/customModels.js", () => {
  beforeEach(() => {
    jest.resetModules();
    mockList.mockReset();
  });

  test("fallback lists only gpt-transcribe when the model list cannot be fetched", async () => {
    mockList.mockRejectedValueOnce(new Error("network down"));
    const { getCustomModels } = require("../../../utils/helpers/customModels");
    const { models, error } = await getCustomModels("openai-stt", "test-key");

    expect(error).toBeNull();
    expect(models.map((m) => m.id)).toEqual(["gpt-transcribe"]);
  });

  test("fallback lists only gpt-transcribe when the model list comes back empty", async () => {
    mockList.mockResolvedValueOnce({ data: [] });
    const { getCustomModels } = require("../../../utils/helpers/customModels");
    const { models } = await getCustomModels("openai-stt", "test-key");

    expect(models.map((m) => m.id)).toEqual(["gpt-transcribe"]);
  });

  test("live list still surfaces gpt-transcribe and filters out realtime/chat models", async () => {
    mockList.mockResolvedValueOnce({
      data: [
        { id: "whisper-1" },
        { id: "gpt-4o-transcribe" },
        { id: "gpt-transcribe" },
        { id: "gpt-realtime" },
        { id: "gpt-4o" },
      ],
    });
    const { getCustomModels } = require("../../../utils/helpers/customModels");
    const { models } = await getCustomModels("openai-stt", "test-key");

    const ids = models.map((m) => m.id);
    expect(ids).toContain("gpt-transcribe");
    expect(ids).not.toContain("gpt-realtime");
    expect(ids).not.toContain("gpt-4o");
  });
});
