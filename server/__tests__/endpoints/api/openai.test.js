/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");

jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: { isMultiUserMode: jest.fn().mockResolvedValue(false) },
}));
jest.mock("../../../models/apiKeys", () => ({
  ApiKey: {
    getBySecret: jest.fn(async (secret) =>
      secret === "valid-key" ? { id: 1, secret } : null
    ),
  },
}));
jest.mock("../../../models/workspace", () => ({
  Workspace: { get: jest.fn() },
}));
jest.mock("../../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn() },
}));
jest.mock("../../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
// Only the image generation route uploads files.
jest.mock("../../../utils/files/multer", () => ({
  handleImageGenUpload: (_request, _response, next) => next(),
}));
jest.mock("../../../utils/chats/openaiCompatible", () => ({
  OpenAICompatibleChat: { chatSync: jest.fn(), streamChat: jest.fn() },
}));

const { Workspace } = require("../../../models/workspace");
const {
  OpenAICompatibleChat,
} = require("../../../utils/chats/openaiCompatible");
const { OllamaAILLM } = require("../../../utils/AiProviders/ollama");
const {
  apiOpenAICompatibleEndpoints,
} = require("../../../endpoints/api/openai");

const IMAGE = "data:image/png;base64,iVBORw0KGgo=";

let server;
let baseUrl;

beforeAll(async () => {
  const app = express();
  app.use(bodyParser.json());
  const router = express.Router();
  apiOpenAICompatibleEndpoints(router);
  app.use("/api", router);
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

afterAll(() => new Promise((resolve) => server.close(resolve)));

beforeEach(() => {
  jest.clearAllMocks();
  Workspace.get.mockResolvedValue({ id: 1, slug: "my-workspace" });
  OpenAICompatibleChat.chatSync.mockResolvedValue({ id: "chat" });
});

function chatCompletion(body) {
  return fetch(`${baseUrl}/v1/openai/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: "Bearer valid-key",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "my-workspace", ...body }),
  });
}

describe("POST /v1/openai/chat/completions history", () => {
  // A follow-up question about an image sent on the turn before. OpenAI
  // clients resend that earlier user message with its content parts.
  const imageFollowUp = [
    {
      role: "user",
      content: [
        { type: "text", text: "What is in this picture?" },
        { type: "image_url", image_url: { url: IMAGE } },
      ],
    },
    { role: "assistant", content: [{ type: "text", text: "A red car." }] },
    { role: "user", content: "What color are its wheels?" },
  ];

  test("passes earlier content parts on as text with the images as attachments", async () => {
    const res = await chatCompletion({ messages: imageFollowUp });
    expect(res.status).toBe(200);

    const { history, prompt } = OpenAICompatibleChat.chatSync.mock.calls[0][0];
    expect(prompt).toBe("What color are its wheels?");
    expect(history).toEqual([
      {
        role: "user",
        content: "What is in this picture?",
        attachments: [
          { name: "uploaded_image_0", mime: "image/png", contentString: IMAGE },
        ],
      },
      { role: "assistant", content: "A red car." },
    ]);
  });

  test("gives a provider that only takes string content a history it can send", async () => {
    await chatCompletion({ messages: imageFollowUp });
    const { history } = OpenAICompatibleChat.chatSync.mock.calls[0][0];

    // Ollama's /api/chat rejects a message whose content is not a string.
    process.env.OLLAMA_BASE_PATH = "http://127.0.0.1:11434";
    jest.spyOn(OllamaAILLM.contextWindows, "ensure").mockResolvedValue();
    const ollama = new OllamaAILLM({}, "llama3.2-vision");
    const messages = ollama.constructPrompt({
      systemPrompt: "You are a helpful assistant.",
      chatHistory: history,
      userPrompt: "What color are its wheels?",
    });

    expect(messages.map(({ content }) => typeof content)).toEqual([
      "string",
      "string",
      "string",
      "string",
    ]);
    expect(messages[1]).toEqual({
      role: "user",
      content: "What is in this picture?",
      images: ["iVBORw0KGgo="],
    });
  });

  test("leaves plain string history as it was sent", async () => {
    await chatCompletion({
      messages: [
        { role: "system", content: "Answer briefly." },
        { role: "user", content: "Hi" },
        { role: "assistant", content: "Hello!" },
        { role: "user", content: "How are you?" },
      ],
    });

    const { history, systemPrompt } =
      OpenAICompatibleChat.chatSync.mock.calls[0][0];
    expect(systemPrompt).toBe("Answer briefly.");
    expect(history).toEqual([
      { role: "user", content: "Hi" },
      { role: "assistant", content: "Hello!" },
    ]);
  });
});
