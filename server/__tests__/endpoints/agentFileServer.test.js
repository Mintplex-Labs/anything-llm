/* eslint-env jest */
const mockStorageFilename = "pptx-0b5e8f2a-3c41-4d6e-9a7b-1f2e3d4c5b6a.pptx";

jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn().mockResolvedValue() },
}));
jest.mock("../../models/scheduledJobRun", () => ({
  ScheduledJobRun: { where: jest.fn().mockResolvedValue([]) },
}));
jest.mock("../../models/workspace", () => ({
  Workspace: {
    whereWithUser: jest.fn().mockResolvedValue([{ id: 1 }]),
    where: jest.fn().mockResolvedValue([{ id: 1 }]),
  },
}));

// One chat in workspace 1, owned by user 2, that generated the file.
const mockOwnerChat = {
  workspaceId: 1,
  user_id: 2,
  include: true,
  response: JSON.stringify({
    text: "Here is your deck.",
    outputs: [
      {
        payload: {
          storageFilename: mockStorageFilename,
          filename: "deck.pptx",
        },
      },
    ],
  }),
};
jest.mock("../../models/workspaceChats", () => ({
  WorkspaceChats: {
    where: jest.fn(async (clause) =>
      [mockOwnerChat].filter(
        (chat) =>
          clause.user_id === undefined || clause.user_id === chat.user_id
      )
    ),
  },
}));
jest.mock("../../utils/agents/aibitat/plugins/create-files/lib", () => ({
  parseFilename: jest.fn(() => ({ extension: "pptx" })),
  getGeneratedFile: jest.fn(async () => ({ buffer: Buffer.from("file") })),
  getMimeType: jest.fn(() => "application/octet-stream"),
  sanitizeFilenameForHeader: jest.fn((name) => name),
}));

const { downloadGeneratedFile } = require("../../endpoints/agentFileServer");

function mockResponse({ user, multiUserMode }) {
  const response = {
    locals: { user, multiUserMode },
    statusCode: 200,
    status: jest.fn((code) => {
      response.statusCode = code;
      return response;
    }),
    json: jest.fn(() => response),
    setHeader: jest.fn(),
    send: jest.fn(() => response),
  };
  return response;
}

async function download({ user, multiUserMode }) {
  const request = {
    params: { filename: mockStorageFilename },
    header: () => null,
  };
  const response = mockResponse({ user, multiUserMode });
  await downloadGeneratedFile(request, response);
  return response;
}

describe("agentFileServer generated file access", () => {
  it("serves the file to the user whose chat generated it", async () => {
    const response = await download({ user: { id: 2 }, multiUserMode: true });
    expect(response.statusCode).toBe(200);
    expect(response.send).toHaveBeenCalled();
  });

  it("does not serve the file to another member of the same workspace", async () => {
    const response = await download({ user: { id: 3 }, multiUserMode: true });
    expect(response.statusCode).toBe(404);
    expect(response.send).not.toHaveBeenCalled();
  });

  it("serves the file in single-user mode", async () => {
    const response = await download({ user: null, multiUserMode: false });
    expect(response.statusCode).toBe(200);
  });
});
