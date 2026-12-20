const { OpenAiEmbedder } = require("../../../../utils/EmbeddingEngines/openAi");

const ORIGINAL_ENV = process.env;

/**
 * An embedder whose client records every request and, like the OpenAI API,
 * rejects one whose inputs add up to more than 300,000 tokens. Each character
 * is counted as one token, which undercounts CJK text (~1.1 tokens a character).
 */
function mockEmbedder() {
  const embedder = new OpenAiEmbedder();
  const requests = [];
  embedder.openai = {
    embeddings: {
      create: jest.fn(async ({ input }) => {
        const tokens = input.reduce((sum, text) => sum + [...text].length, 0);
        requests.push({ inputs: input.length, tokens });
        if (tokens > 300_000)
          throw new Error(
            `Requested ${tokens} tokens, max 300000 tokens per request`
          );
        return {
          data: input.map((text, index) => ({
            index,
            embedding: [text.length],
          })),
        };
      }),
    },
  };
  return { embedder, requests };
}

beforeEach(() => {
  process.env = { ...ORIGINAL_ENV, OPEN_AI_KEY: "sk-test" };
  jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
  jest.restoreAllMocks();
});

describe("OpenAiEmbedder.embedChunks", () => {
  it("keeps every request under OpenAI's per-request token limit", async () => {
    // 1,000 characters of Chinese text is ~1,100 tokens, so 500 of these
    // default-sized chunks are well over 300,000 tokens.
    const sentence = "人工智能是计算机科学的一个分支，它企图了解智能的实质。";
    const chunk = sentence
      .repeat(Math.ceil(1000 / sentence.length))
      .slice(0, 1000);
    const textChunks = Array.from({ length: 600 }, (_, i) => `${i}${chunk}`);

    const { embedder, requests } = mockEmbedder();
    const vectors = await embedder.embedChunks(textChunks);

    expect(requests.every((request) => request.tokens <= 300_000)).toBe(true);
    expect(vectors).toHaveLength(textChunks.length);
    expect(vectors).toEqual(textChunks.map((text) => [text.length]));
  });

  it("still sends up to maxConcurrentChunks short chunks in one request", async () => {
    const textChunks = Array.from({ length: 1200 }, (_, i) => `chunk ${i}`);
    const { embedder, requests } = mockEmbedder();
    const vectors = await embedder.embedChunks(textChunks);

    expect(requests.map((request) => request.inputs)).toEqual([500, 500, 200]);
    expect(vectors).toEqual(textChunks.map((text) => [text.length]));
  });
});
