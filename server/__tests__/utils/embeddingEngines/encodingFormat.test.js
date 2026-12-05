jest.mock("../../../utils/helpers", () => ({
  toChunks: jest.fn((arr) => [arr]),
  reportEmbeddingProgress: jest.fn(),
  maximumChunkLength: jest.fn(() => 8191),
}));

// Inject a stub transport into the real OpenAI SDK so no network call is made
// and we can observe the exact request body the embedder sends.
let mockStubFetch;
jest.mock("openai", () => {
  const actual = jest.requireActual("openai");
  return {
    OpenAI: jest.fn().mockImplementation((options) =>
      new actual.OpenAI({ ...options, fetch: (...args) => mockStubFetch(...args) })
    ),
  };
});

/**
 * OpenAI SDK 4.95.1 (pinned by this repo) silently defaults an omitted
 * `encoding_format` to "base64" and base64-decodes the response. Providers
 * that answer with plain float arrays are turned into a single zero value.
 * These tests exercise that exact path through each embedder with a provider
 * stub that returns plain floats, so a regression is caught without any
 * credentials or network access.
 */
const PLAIN_VECTOR = [0.1, 0.2, 0.3, 0.4];
let requests;

beforeEach(() => {
  requests = [];
  mockStubFetch = jest.fn(async (_url, init) => {
    requests.push(JSON.parse(init.body));
    return {
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({
        object: "list",
        data: [{ object: "embedding", index: 0, embedding: PLAIN_VECTOR }],
        model: "test-embed",
        usage: { prompt_tokens: 1, total_tokens: 1 },
      }),
    };
  });
});

afterEach(() => {
  jest.clearAllMocks();
});

const cases = [
  {
    name: "Cohere",
    path: "../../../utils/EmbeddingEngines/cohere",
    exportName: "CohereEmbedder",
    env: { COHERE_API_KEY: "test" },
  },
  {
    name: "Gemini",
    path: "../../../utils/EmbeddingEngines/gemini",
    exportName: "GeminiEmbedder",
    env: { GEMINI_EMBEDDING_API_KEY: "test" },
  },
  {
    name: "LiteLLM",
    path: "../../../utils/EmbeddingEngines/liteLLM",
    exportName: "LiteLLMEmbedder",
    env: { LITE_LLM_BASE_PATH: "https://litellm.local/v1" },
  },
  {
    name: "OpenRouter",
    path: "../../../utils/EmbeddingEngines/openRouter",
    exportName: "OpenRouterEmbedder",
    env: { OPENROUTER_API_KEY: "test" },
  },
];

describe.each(cases)("$name embedder pins encoding_format to float", ({ path, exportName, env }) => {
  it("sends float and keeps a plain float vector intact", async () => {
    for (const [key, value] of Object.entries(env)) process.env[key] = value;
    try {
      const Embedder = require(path)[exportName];
      const result = await new Embedder().embedChunks(["hello"]);

      expect(requests).toHaveLength(1);
      expect(requests[0]).toHaveProperty("encoding_format", "float");
      expect(result).toHaveLength(1);
      expect(Array.from(result[0])).toEqual(PLAIN_VECTOR);
    } finally {
      for (const key of Object.keys(env)) delete process.env[key];
    }
  });
});
