/* eslint-env jest */
const {
  prepareChatsForExport,
  exportChatsAsType,
} = require("../../../utils/helpers/chat/convertTo");

// Mock the database models
jest.mock("../../../models/workspaceChats");
jest.mock("../../../models/embedChats");
jest.mock("../../../models/workspace");
jest.mock("../../../models/embedConfig");

const { WorkspaceChats } = require("../../../models/workspaceChats");
const { EmbedChats } = require("../../../models/embedChats");
const { Workspace } = require("../../../models/workspace");
const { EmbedConfig } = require("../../../models/embedConfig");

const mockWorkspace = { id: 1, openAiPrompt: "Test OpenAI Prompt" };

const mockChat = (withImages = false) => {
  return {
    id: 1,
    workspaceId: 1,
    prompt: "Test prompt",
    response: JSON.stringify({
      text: "Test response",
      attachments: withImages ? [
        { mime: "image/png", name: "image.png", contentString: "data:image/png;base64,iVBORw0KGg....=" },
        { mime: "image/jpeg", name: "image2.jpeg", contentString: "data:image/jpeg;base64,iVBORw0KGg....=" }
      ] : [],
      sources: [],
      metrics: {},
    }),
    createdAt: new Date(),
    workspace: { name: "Test Workspace" },
    user: { username: "testuser" },
    feedbackScore: 1,
  }
};

describe("prepareChatsForExport", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    WorkspaceChats.whereWithData = jest.fn().mockResolvedValue([]);
    EmbedChats.whereWithEmbedAndWorkspace = jest.fn().mockResolvedValue([]);
    Workspace.get = jest.fn().mockResolvedValue(mockWorkspace);
    EmbedConfig.getWithWorkspace = jest.fn().mockResolvedValue(null);
  });

  test("should throw error for invalid chat type", async () => {
    await expect(prepareChatsForExport("json", "invalid"))
      .rejects
      .toThrow("Invalid chat type: invalid");
  });

  test("should throw error for invalid export type", async () => {
    await expect(prepareChatsForExport("invalid", "workspace"))
      .rejects
      .toThrow("Invalid export type: invalid");
  });

  // CSV and JSON are the same format, so we can test them together
  test("should return prepared data in csv and json format for workspace chat type", async () => {
    const chatExample = mockChat();
    WorkspaceChats.whereWithData.mockResolvedValue([chatExample]);
    const result = await prepareChatsForExport("json", "workspace");

    const responseJson = JSON.parse(chatExample.response);
    expect(result).toBeDefined();
    expect(result).toEqual([{
      id: chatExample.id,
      prompt: chatExample.prompt,
      response: responseJson.text,
      sent_at: chatExample.createdAt,
      rating: chatExample.feedbackScore ? "GOOD" : "BAD",
      username: chatExample.user.username,
      workspace: chatExample.workspace.name,
      attachments: [],
    }]);
  });

  test("Should handle attachments for workspace chat type when json format is selected", async () => {
    const chatExample = mockChat(true);
    WorkspaceChats.whereWithData.mockResolvedValue([chatExample]);
    const result = await prepareChatsForExport("json", "workspace");

    const responseJson = JSON.parse(chatExample.response);
    expect(result).toBeDefined();
    expect(result).toEqual([{
      id: chatExample.id,
      prompt: chatExample.prompt,
      response: responseJson.text,
      sent_at: chatExample.createdAt,
      rating: chatExample.feedbackScore ? "GOOD" : "BAD",
      username: chatExample.user.username,
      workspace: chatExample.workspace.name,
      attachments: [
        {
          type: "image",
          image: responseJson.attachments[0].contentString,
        },
        {
          type: "image",
          image: responseJson.attachments[1].contentString,
        },
      ]
    }]);
  });

  test("Should ignore attachments for workspace chat type when csv format is selected", async () => {
    const chatExample = mockChat(true);
    WorkspaceChats.whereWithData.mockResolvedValue([chatExample]);
    const result = await prepareChatsForExport("csv", "workspace");

    const responseJson = JSON.parse(chatExample.response);
    expect(result).toBeDefined();
    expect(result.attachments).not.toBeDefined();
    expect(result).toEqual([{
      id: chatExample.id,
      prompt: chatExample.prompt,
      response: responseJson.text,
      sent_at: chatExample.createdAt,
      rating: chatExample.feedbackScore ? "GOOD" : "BAD",
      username: chatExample.user.username,
      workspace: chatExample.workspace.name,
    }]);
  });

  test("should escape formulas in csv but not the placeholder of an unrated chat", async () => {
    WorkspaceChats.whereWithData.mockResolvedValue([
      { ...mockChat(), prompt: "--1+1", feedbackScore: null },
    ]);
    const { data } = await exportChatsAsType("csv", "workspace");
    expect(data).toContain(`"'--1+1"`);
    expect(data).toMatch(/,"--"$/);
  });

  test("should return prepared data in jsonAlpaca format for workspace chat type", async () => {
    const chatExample = mockChat();
    const imageChatExample = mockChat(true);
    WorkspaceChats.whereWithData.mockResolvedValue([chatExample, imageChatExample]);
    const result = await prepareChatsForExport("jsonAlpaca", "workspace");

    const responseJson1 = JSON.parse(chatExample.response);
    const responseJson2 = JSON.parse(imageChatExample.response);
    expect(result).toBeDefined();

    // Alpaca format does not support attachments - so they are not included
    expect(result[0].attachments).not.toBeDefined();
    expect(result[1].attachments).not.toBeDefined();
    expect(result).toEqual([{
      instruction: mockWorkspace.openAiPrompt,
      input: chatExample.prompt,
      output: responseJson1.text,
    },
    {
      instruction: mockWorkspace.openAiPrompt,
      input: imageChatExample.prompt,
      output: responseJson2.text,
    }]);
  });

  test("should return prepared data in jsonl format for workspace chat type", async () => {
    const chatExample = mockChat();
    const responseJson = JSON.parse(chatExample.response);
    WorkspaceChats.whereWithData.mockResolvedValue([chatExample]);
    const result = await prepareChatsForExport("jsonl", "workspace");
    expect(result).toBeDefined();
    expect(result).toEqual(
      {
        [chatExample.workspaceId]: {
          messages: [
            {
              role: "system",
              content: [{
                type: "text",
                text: mockWorkspace.openAiPrompt,
              }],
            },
            {
              role: "user",
              content: [{
                type: "text",
                text: chatExample.prompt,
              }],
            },
            {
              role: "assistant",
              content: [{
                type: "text",
                text: responseJson.text,
              }],
            },
          ],
        },
      },
    );
  });

  test("should return prepared data in jsonl format for workspace chat type with attachments", async () => {
    const chatExample = mockChat();
    const imageChatExample = mockChat(true);
    const responseJson = JSON.parse(chatExample.response);
    const imageResponseJson = JSON.parse(imageChatExample.response);

    WorkspaceChats.whereWithData.mockResolvedValue([chatExample, imageChatExample]);
    const result = await prepareChatsForExport("jsonl", "workspace");
    expect(result).toBeDefined();
    expect(result).toEqual(
      {
        [chatExample.workspaceId]: {
          messages: [
            {
              role: "system",
              content: [{
                type: "text",
                text: mockWorkspace.openAiPrompt,
              }],
            },
            {
              role: "user",
              content: [{
                type: "text",
                text: chatExample.prompt,
              }],
            },
            {
              role: "assistant",
              content: [{
                type: "text",
                text: responseJson.text,
              }],
            },
            {
              role: "user",
              content: [{
                type: "text",
                text: imageChatExample.prompt,
              }, {
                type: "image",
                image: imageResponseJson.attachments[0].contentString,
              }, {
                type: "image",
                image: imageResponseJson.attachments[1].contentString,
              }],
            },
            {
              role: "assistant",
              content: [{
                type: "text",
                text: imageResponseJson.text,
              }],
            },
          ],
        },
      },
    );
  });

  test("should keep embed chats from different workspaces apart in jsonl format", async () => {
    const workspaces = {
      10: { id: 1, openAiPrompt: "Prompt A" },
      20: { id: 2, openAiPrompt: "Prompt B" },
    };
    EmbedConfig.getWithWorkspace.mockImplementation(async ({ id }) => ({
      id,
      workspace: workspaces[id],
    }));
    const embedChat = (id, embed_id) => ({
      id,
      embed_id,
      prompt: "Test prompt",
      response: JSON.stringify({ text: "Test response", sources: [] }),
      createdAt: new Date(),
      embed_config: { workspace: { name: "Test Workspace" } },
    });
    EmbedChats.whereWithEmbedAndWorkspace.mockResolvedValue([
      embedChat(1, 10),
      embedChat(2, 20),
    ]);
    const result = await prepareChatsForExport("jsonl", "embed");
    expect(Object.keys(result)).toEqual(["1", "2"]);
    expect(result[1].messages[0].content[0].text).toBe("Prompt A");
    expect(result[2].messages[0].content[0].text).toBe("Prompt B");
  });

  test("filters embed chat export when workspaceIds is provided", async () => {
    const embedChat = {
      id: 1,
      embed_id: 10,
      prompt: "Scoped prompt",
      response: JSON.stringify({ text: "Scoped response", sources: [] }),
      createdAt: new Date("2026-01-01T00:00:00Z"),
      embed_config: { workspace: { name: "Workspace 1" } },
      feedbackScore: true,
    };
    EmbedConfig.getWithWorkspace.mockResolvedValue({
      id: 10,
      workspace: { id: 1, openAiPrompt: "Prompt A" },
    });
    EmbedChats.whereWithEmbedAndWorkspace.mockResolvedValue([embedChat]);

    const jsonResult = await exportChatsAsType("json", "embed", {
      workspaceIds: [1, 3],
    });
    expect(JSON.parse(jsonResult.data)).toEqual([
      expect.objectContaining({
        id: 1,
        prompt: "Scoped prompt",
        response: "Scoped response",
        workspace: "Workspace 1",
      }),
    ]);
    expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
      { embed_config: { workspace_id: { in: [1, 3] } } },
      null,
      { id: "asc" },
      null
    );

    EmbedChats.whereWithEmbedAndWorkspace.mockClear();
    const csvResult = await exportChatsAsType("csv", "embed", {
      workspaceIds: [1, 3],
    });
    expect(csvResult.data).toContain("Scoped prompt");
    expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
      { embed_config: { workspace_id: { in: [1, 3] } } },
      null,
      { id: "asc" },
      null
    );

    EmbedChats.whereWithEmbedAndWorkspace.mockClear();
    const alpacaResult = await exportChatsAsType("jsonAlpaca", "embed", {
      workspaceIds: [1, 3],
    });
    expect(JSON.parse(alpacaResult.data)).toEqual([
      {
        instruction: "Prompt A",
        input: "Scoped prompt",
        output: "Scoped response",
      },
    ]);
    expect(EmbedConfig.getWithWorkspace).toHaveBeenCalledWith({
      id: 10,
      workspace_id: { in: [1, 3] },
    });

    EmbedChats.whereWithEmbedAndWorkspace.mockClear();
    EmbedConfig.getWithWorkspace.mockClear();
    const jsonlResult = await prepareChatsForExport("jsonl", "embed", {
      workspaceIds: [1, 3],
    });
    expect(Object.keys(jsonlResult)).toEqual(["1"]);
    expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
      { embed_config: { workspace_id: { in: [1, 3] } } },
      null,
      { id: "asc" },
      null
    );
    expect(EmbedConfig.getWithWorkspace).toHaveBeenCalledWith({
      id: 10,
      workspace_id: { in: [1, 3] },
    });
  });

  test("drops embed chat rows if embed moved outside workspaceIds before lookup", async () => {
    EmbedConfig.getWithWorkspace.mockResolvedValue(null);
    EmbedChats.whereWithEmbedAndWorkspace.mockResolvedValue([
      {
        id: 1,
        embed_id: 10,
        prompt: "Moved prompt",
        response: JSON.stringify({ text: "Moved response", sources: [] }),
        createdAt: new Date("2026-01-01T00:00:00Z"),
        embed_config: { workspace: { name: "Workspace 1" } },
      },
    ]);

    const jsonlResult = await prepareChatsForExport("jsonl", "embed", {
      workspaceIds: [1],
    });
    expect(jsonlResult).toEqual({});
  });

  test("throws TypeError when workspaceIds is neither an array nor null", async () => {
    await expect(
      prepareChatsForExport("json", "embed", { workspaceIds: 1 })
    ).rejects.toThrow(TypeError);
    await expect(
      exportChatsAsType("json", "embed", { workspaceIds: "1" })
    ).rejects.toThrow(TypeError);
  });

  test("returns empty embed export without querying when workspaceIds is empty", async () => {
    const jsonResult = await exportChatsAsType("json", "embed", {
      workspaceIds: [],
    });
    expect(JSON.parse(jsonResult.data)).toEqual([]);

    const csvResult = await exportChatsAsType("csv", "embed", {
      workspaceIds: [],
    });
    expect(csvResult.data).toBe("id,workspace,prompt,response,sent_at");

    const alpacaResult = await exportChatsAsType("jsonAlpaca", "embed", {
      workspaceIds: [],
    });
    expect(JSON.parse(alpacaResult.data)).toEqual([]);

    const jsonlResult = await prepareChatsForExport("jsonl", "embed", {
      workspaceIds: [],
    });
    expect(jsonlResult).toEqual({});
    expect(EmbedChats.whereWithEmbedAndWorkspace).not.toHaveBeenCalled();
  });

  test("keeps embed export unscoped when options are omitted or null", async () => {
    await prepareChatsForExport("json", "embed");
    expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
      {},
      null,
      { id: "asc" },
      null
    );

    EmbedChats.whereWithEmbedAndWorkspace.mockClear();
    await exportChatsAsType("json", "embed", null);
    expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
      {},
      null,
      { id: "asc" },
      null
    );
  });

  test("ignores workspaceIds for workspace chat exports", async () => {
    await exportChatsAsType("json", "workspace", { workspaceIds: [] });
    expect(WorkspaceChats.whereWithData).toHaveBeenCalledWith({}, null, null, {
      id: "asc",
    });
  });
});