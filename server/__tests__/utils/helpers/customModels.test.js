/* eslint-env jest */

/**
 * Regression tests for custom model discovery API-key handling.
 *
 * The settings form sends the unsaved key typed into the form, or `true` when
 * the field still holds a saved key. Those credentials must reach the
 * provider's model list request instead of being dropped in favour of the
 * environment variable.
 */

const fs = require("fs");
const os = require("os");
const path = require("path");

// Keep the helper's unrelated provider imports out of this suite so the test
// exercises only the three providers under test.
jest.mock("../../../utils/AiProviders/openRouter", () => ({}));
jest.mock("../../../utils/EmbeddingEngines/openRouter", () => ({}));
jest.mock("../../../utils/AiProviders/apipie", () => ({}));
jest.mock("../../../utils/AiProviders/perplexity", () => ({}));
jest.mock("../../../utils/AiProviders/fireworksAi", () => ({}));
jest.mock("../../../utils/TextToSpeech/elevenLabs", () => ({}));
jest.mock("../../../utils/AiProviders/novita", () => ({}));
jest.mock("../../../utils/AiProviders/lmStudio", () => ({}));
jest.mock("../../../utils/AiProviders/nvidiaNim", () => ({}));
jest.mock("../../../utils/AiProviders/gemini", () => ({}));
jest.mock("../../../utils/AiProviders/lemonade", () => ({}));
jest.mock("../../../utils/EmbeddingEngines/native", () => ({
  NativeEmbedder: class {},
}));

const ORIGINAL_ENV = { ...process.env };
const TEST_STORAGE = fs.mkdtempSync(
  path.join(os.tmpdir(), "custom-models-api-key-")
);
process.env.STORAGE_DIR = TEST_STORAGE;
process.env.SIG_KEY = "test";
process.env.SIG_SALT = "test";

const { getCustomModels } = require("../../../utils/helpers/customModels");

const PROVIDERS = [
  ["cometapi", "COMETAPI_LLM_API_KEY"],
  ["ppio", "PPIO_API_KEY"],
  ["giteeai", "GITEE_AI_API_KEY"],
];

const lastAuthorization = (fetchMock) => {
  const [, options] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
  return options.headers.Authorization;
};

describe.each(PROVIDERS)("%s model discovery API key", (provider, envKey) => {
  let fetchMock;

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV, STORAGE_DIR: TEST_STORAGE };
    process.env.SIG_KEY = "test";
    process.env.SIG_SALT = "test";
    process.env[envKey] = "sk-saved";
    fetchMock = jest.fn(async () => ({
      json: async () => ({ data: [] }),
    }));
    global.fetch = fetchMock;
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  test("uses the API key provided by the caller", async () => {
    await getCustomModels(provider, "sk-typed");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(lastAuthorization(fetchMock)).toBe("Bearer sk-typed");
  });

  test("uses the saved key when the caller passes the saved-key marker", async () => {
    await getCustomModels(provider, true);
    expect(lastAuthorization(fetchMock)).toBe("Bearer sk-saved");
  });

  test("falls back to the saved key when the caller sends none", async () => {
    await getCustomModels(provider);
    expect(lastAuthorization(fetchMock)).toBe("Bearer sk-saved");
  });

  test("omits Authorization when no key is available", async () => {
    delete process.env[envKey];
    await getCustomModels(provider);
    expect(lastAuthorization(fetchMock)).toBeUndefined();
  });
});

afterAll(() => {
  fs.rmSync(TEST_STORAGE, { recursive: true, force: true });
});
