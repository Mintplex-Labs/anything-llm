/* eslint-env jest */
// utils/files resolves its storage paths from STORAGE_DIR at require time.
process.env.STORAGE_DIR = __dirname;

const express = require("express");
const bodyParser = require("body-parser");
const OpenAI = require("openai");

const mockVector = [0.25, -0.5, 0.75, -0.875];
jest.mock("../../../utils/middleware/validApiKey", () => ({
  validApiKey: (_request, _response, next) => next(),
}));
jest.mock("../../../utils/helpers", () => ({
  getEmbeddingEngineSelection: () => ({
    model: "test-embedder",
    embedChunks: async (input) => input.map(() => mockVector),
  }),
}));

const {
  apiOpenAICompatibleEndpoints,
} = require("../../../endpoints/api/openai");

describe("OpenAI compatible /embeddings", () => {
  let server;
  let baseURL;

  beforeAll(async () => {
    const app = express();
    app.use(bodyParser.json());
    const router = express.Router();
    apiOpenAICompatibleEndpoints(router);
    app.use("/api", router);
    server = await new Promise((resolve) => {
      const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
    });
    baseURL = `http://127.0.0.1:${server.address().port}/api/v1/openai`;
  });

  afterAll(() => new Promise((resolve) => server.close(resolve)));

  test("returns the vector as base64 float32 bytes when asked for base64", async () => {
    const response = await fetch(`${baseURL}/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: "hello", encoding_format: "base64" }),
    });
    const { data } = await response.json();
    const bytes = Buffer.from(data[0].embedding, "base64");
    expect(
      Array.from(new Float32Array(bytes.buffer, bytes.byteOffset, 4))
    ).toEqual(mockVector);
  });

  test("the OpenAI SDK gets the full vector with its default encoding", async () => {
    const client = new OpenAI({ baseURL, apiKey: "test-key" });
    const result = await client.embeddings.create({ input: "hello" });
    expect(result.data[0].embedding).toEqual(mockVector);
  });

  test("keeps returning float arrays by default", async () => {
    const response = await fetch(`${baseURL}/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: ["hello", "world"] }),
    });
    const { data } = await response.json();
    expect(data.map(({ embedding }) => embedding)).toEqual([
      mockVector,
      mockVector,
    ]);
  });
});
