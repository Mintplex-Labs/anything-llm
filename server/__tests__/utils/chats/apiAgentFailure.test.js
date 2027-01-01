jest.mock("../../../utils/helpers/modelPricing", () => ({}));

const { ApiChatHandler } = require("../../../utils/chats/apiChatHandler");
const { EphemeralAgentHandler } = require("../../../utils/agents/ephemeral");
const { WorkspaceChats } = require("../../../models/workspaceChats");
const { SlashCommandPresets } = require("../../../models/slashCommandsPresets");
const { Telemetry } = require("../../../models/telemetry");

const request = {
  workspace: { id: 1, chatMode: "chat" },
  message: "@agent summarize this",
};
const failure = "The agent model failed to respond: 503 unavailable";
const abort = {
  id: expect.any(String),
  type: "abort",
  textResponse: null,
  close: true,
  error: failure,
};

function runAgent(...events) {
  const agent = EphemeralAgentHandler.prototype;
  jest.spyOn(agent, "init").mockResolvedValue();
  jest.spyOn(agent, "createAIbitat").mockImplementation(function ({ handler }) {
    this.aibitat = {
      async start() {
        // The handler subscribes to the close event after starting the agent.
        await Promise.resolve();
        for (const event of events) handler.send(JSON.stringify(event));
        handler.close();
      },
    };
  });
}

beforeEach(() => {
  jest.spyOn(SlashCommandPresets, "where").mockResolvedValue([]);
  jest.spyOn(Telemetry, "sendTelemetry").mockResolvedValue();
  jest.spyOn(WorkspaceChats, "new").mockResolvedValue({});
});
afterEach(() => jest.restoreAllMocks());

test("chatSync aborts without saving an agent failure as an answer", async () => {
  runAgent({ type: "wssFailure", content: failure });

  expect(await ApiChatHandler.chatSync(request)).toMatchObject(abort);
  expect(WorkspaceChats.new).not.toHaveBeenCalled();
});

test("streamChat aborts once after partial agent output without saving it", async () => {
  runAgent(
    {
      type: "reportStreamEvent",
      content: { type: "textResponseChunk", content: "partial" },
    },
    { type: "wssFailure", content: failure }
  );
  const chunks = [];
  const response = {
    write: (data) => chunks.push(JSON.parse(data.replace(/^data: /, ""))),
  };

  await ApiChatHandler.streamChat({ ...request, response });

  expect(chunks).toMatchObject([
    { type: "textResponseChunk", textResponse: "partial", close: false },
    { ...abort, id: chunks[0].id },
  ]);
  expect(WorkspaceChats.new).not.toHaveBeenCalled();
});

test("a normal reply quoting the error is still saved", async () => {
  runAgent({ from: "@agent", to: "USER", content: failure });

  expect(await ApiChatHandler.chatSync(request)).toMatchObject({
    type: "textResponse",
    textResponse: failure,
    error: null,
  });
  expect(WorkspaceChats.new).toHaveBeenCalledTimes(1);
});
