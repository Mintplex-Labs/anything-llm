/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

// Real file helpers run against a throwaway storage folder. Only the database
// models are mocked, with an in-memory store that applies the same filters
// Prisma would.
const STORAGE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "agent-files-"));
process.env.STORAGE_DIR = STORAGE_DIR;

const mockDb = { workspaces: [], memberships: [], chats: [], runs: [] };

jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn().mockResolvedValue() },
}));
jest.mock("../../models/workspace", () => ({
  Workspace: {
    where: jest.fn(async () => mockDb.workspaces),
    whereWithUser: jest.fn(async (user) =>
      mockDb.workspaces.filter((w) =>
        mockDb.memberships.some(
          (m) => m.workspaceId === w.id && m.userId === user.id
        )
      )
    ),
  },
}));
jest.mock("../../models/workspaceChats", () => ({
  WorkspaceChats: {
    where: jest.fn(async (clause) =>
      mockDb.chats.filter(
        (chat) =>
          clause.workspaceId.in.includes(chat.workspaceId) &&
          chat.response.includes(clause.response.contains) &&
          (clause.user_id === undefined || clause.user_id === chat.user_id)
      )
    ),
  },
}));
jest.mock("../../models/scheduledJobRun", () => ({
  ScheduledJobRun: {
    where: jest.fn(async (clause) =>
      mockDb.runs.filter(
        (run) =>
          run.status === clause.status &&
          run.result.includes(clause.result.contains)
      )
    ),
  },
}));

const { Telemetry } = require("../../models/telemetry");
const { Workspace } = require("../../models/workspace");
const { WorkspaceChats } = require("../../models/workspaceChats");
const { ScheduledJobRun } = require("../../models/scheduledJobRun");
const createFilesLib = require("../../utils/agents/aibitat/plugins/create-files/lib");
const { validatedRequest } = require("../../utils/middleware/validatedRequest");
const {
  agentFileServerEndpoints,
  downloadGeneratedFile,
  serveGeneratedImage,
} = require("../../endpoints/agentFileServer");

const FILE = "pptx-0b5e8f2a-3c41-4d6e-9a7b-1f2e3d4c5b6a.pptx";
const IMAGE = "img-6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f.png";
const FILE_BYTES = Buffer.from("pptx-bytes");
const IMAGE_BYTES = Buffer.from("png-bytes");

const ALICE = { id: 1 };
const BOB = { id: 2 };
const CAROL = { id: 3 };

function chatResponse(storageFilename, { text = "Done.", filename } = {}) {
  return JSON.stringify({
    text,
    outputs: [{ payload: { storageFilename, filename } }],
  });
}

function bobsChat(storageFilename, overrides = {}) {
  return {
    workspaceId: 1,
    user_id: BOB.id,
    include: true,
    response: chatResponse(storageFilename, { filename: "Q3 deck.pptx" }),
    ...overrides,
  };
}

function mockResponse({ user = null, multiUserMode = false } = {}) {
  const response = {
    locals: { user, multiUserMode },
    statusCode: 200,
    headers: {},
    body: undefined,
    status: jest.fn((code) => {
      response.statusCode = code;
      return response;
    }),
    json: jest.fn((body) => {
      response.body = body;
      return response;
    }),
    setHeader: jest.fn((name, value) => {
      response.headers[name] = value;
    }),
    send: jest.fn((body) => {
      response.body = body;
      return response;
    }),
  };
  return response;
}

async function call(handler, filename, ctx) {
  const request = { params: { filename }, header: () => null };
  const response = mockResponse(ctx);
  await handler(request, response);
  return response;
}

const download = (filename, ctx) => call(downloadGeneratedFile, filename, ctx);
const image = (filename, ctx) => call(serveGeneratedImage, filename, ctx);

const multiUser = (user) => ({ user, multiUserMode: true });
const singleUser = { user: null, multiUserMode: false };

beforeAll(() => {
  const filesDir = path.join(STORAGE_DIR, "generated-files");
  const imagesDir = path.join(STORAGE_DIR, "generated-images");
  fs.mkdirSync(filesDir, { recursive: true });
  fs.mkdirSync(imagesDir, { recursive: true });
  fs.writeFileSync(path.join(filesDir, FILE), FILE_BYTES);
  fs.writeFileSync(path.join(imagesDir, IMAGE), IMAGE_BYTES);
  // A file outside storage that traversal attempts would aim at.
  fs.writeFileSync(path.join(STORAGE_DIR, "secret.pptx"), "secret");
});

afterAll(() => {
  fs.rmSync(STORAGE_DIR, { recursive: true, force: true });
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.spyOn(console, "warn").mockImplementation(() => {});
  // Workspace 1: alice and bob are members, carol is not.
  mockDb.workspaces = [{ id: 1 }, { id: 2 }];
  mockDb.memberships = [
    { workspaceId: 1, userId: ALICE.id },
    { workspaceId: 1, userId: BOB.id },
    { workspaceId: 2, userId: CAROL.id },
  ];
  mockDb.chats = [bobsChat(FILE), bobsChat(IMAGE)];
  mockDb.runs = [];
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("agentFileServerEndpoints", () => {
  it("does nothing without an app", () => {
    expect(() => agentFileServerEndpoints(null)).not.toThrow();
  });

  it("registers both routes behind session validation", () => {
    const app = { get: jest.fn() };
    agentFileServerEndpoints(app);

    expect(app.get).toHaveBeenCalledTimes(2);
    const routes = Object.fromEntries(
      app.get.mock.calls.map(([route, middleware, handler]) => [
        route,
        { middleware, handler },
      ])
    );

    const files = routes["/agent-skills/generated-files/:filename"];
    expect(files.handler).toBe(downloadGeneratedFile);
    expect(files.middleware[0]).toBe(validatedRequest);
    expect(files.middleware).toHaveLength(2);

    const images = routes["/image-generation/generated-images/:filename"];
    expect(images.handler).toBe(serveGeneratedImage);
    expect(images.middleware[0]).toBe(validatedRequest);
    expect(images.middleware).toHaveLength(2);
  });
});

describe("downloadGeneratedFile", () => {
  describe("single-user mode", () => {
    it("serves the file as an attachment under its display name", async () => {
      const response = await download(FILE, singleUser);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual(FILE_BYTES);
      expect(response.headers["Content-Type"]).toBe(
        createFilesLib.getMimeType(".pptx")
      );
      expect(response.headers["Content-Disposition"]).toBe(
        'attachment; filename="Q3 deck.pptx"'
      );
      expect(response.headers["Content-Length"]).toBe(FILE_BYTES.length);
      expect(Workspace.where).toHaveBeenCalled();
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(Telemetry.sendTelemetry).toHaveBeenCalledWith(
        "agent_generated_file_downloaded",
        { type: createFilesLib.getMimeType(".pptx") }
      );
    });

    it("does not scope the chat lookup by user", async () => {
      await download(FILE, singleUser);
      expect(WorkspaceChats.where.mock.calls[0][0]).not.toHaveProperty(
        "user_id"
      );
    });

    it("falls back to the storage filename when the output has no name", async () => {
      mockDb.chats = [
        bobsChat(FILE, { response: chatResponse(FILE, { filename: "" }) }),
      ];
      const response = await download(FILE, singleUser);
      expect(response.headers["Content-Disposition"]).toBe(
        `attachment; filename="${FILE}"`
      );
    });

    it("serves a file from a completed scheduled job run", async () => {
      mockDb.chats = [];
      mockDb.runs = [
        {
          status: "completed",
          result: chatResponse(FILE, { filename: "nightly.pptx" }),
        },
      ];
      const response = await download(FILE, singleUser);

      expect(response.statusCode).toBe(200);
      expect(response.headers["Content-Disposition"]).toBe(
        'attachment; filename="nightly.pptx"'
      );
    });

    it("ignores scheduled job runs that did not complete", async () => {
      mockDb.chats = [];
      mockDb.runs = [{ status: "failed", result: chatResponse(FILE) }];
      const response = await download(FILE, singleUser);
      expect(response.statusCode).toBe(404);
    });

    it("prefers the chat over a scheduled job run", async () => {
      mockDb.runs = [
        {
          status: "completed",
          result: chatResponse(FILE, { filename: "nightly.pptx" }),
        },
      ];
      const response = await download(FILE, singleUser);
      expect(response.headers["Content-Disposition"]).toBe(
        'attachment; filename="Q3 deck.pptx"'
      );
      expect(ScheduledJobRun.where).not.toHaveBeenCalled();
    });
  });

  describe("multi-user mode", () => {
    it("serves the file to the user whose chat generated it", async () => {
      const response = await download(FILE, multiUser(BOB));

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual(FILE_BYTES);
      expect(Workspace.whereWithUser).toHaveBeenCalledWith(BOB);
      expect(WorkspaceChats.where.mock.calls[0][0].user_id).toBe(BOB.id);
    });

    it("does not serve the file to another member of the same workspace", async () => {
      const response = await download(FILE, multiUser(ALICE));

      expect(response.statusCode).toBe(404);
      expect(response.body).toEqual({
        error: "File not found or access denied",
      });
      expect(response.send).not.toHaveBeenCalled();
    });

    it("does not serve the file to a user outside the workspace", async () => {
      const response = await download(FILE, multiUser(CAROL));
      expect(response.statusCode).toBe(404);
      expect(response.send).not.toHaveBeenCalled();
    });

    it("does not serve the file when the user has no workspaces", async () => {
      mockDb.memberships = [];
      const response = await download(FILE, multiUser(BOB));
      expect(response.statusCode).toBe(404);
      expect(WorkspaceChats.where).not.toHaveBeenCalled();
    });

    it("does not serve the file when there is no user", async () => {
      const response = await download(FILE, multiUser(null));

      expect(response.statusCode).toBe(404);
      expect(Workspace.where).not.toHaveBeenCalled();
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(WorkspaceChats.where).not.toHaveBeenCalled();
    });

    it("never falls back to scheduled job runs", async () => {
      mockDb.chats = [];
      mockDb.runs = [{ status: "completed", result: chatResponse(FILE) }];
      const response = await download(FILE, multiUser(BOB));

      expect(response.statusCode).toBe(404);
      expect(ScheduledJobRun.where).not.toHaveBeenCalled();
    });
  });

  describe("chat matching", () => {
    it("does not serve a file that is only mentioned in a chat's text", async () => {
      // Alice pastes Bob's filename into her own chat to try to claim it.
      mockDb.chats = [
        {
          workspaceId: 1,
          user_id: ALICE.id,
          include: true,
          response: JSON.stringify({ text: `Here: ${FILE}`, outputs: [] }),
        },
      ];
      const response = await download(FILE, multiUser(ALICE));
      expect(response.statusCode).toBe(404);
    });

    it("does not serve a file whose name is a substring of another output", async () => {
      mockDb.chats = [
        bobsChat(FILE, {
          response: chatResponse(`x${FILE}`, { filename: "other.pptx" }),
        }),
      ];
      const response = await download(FILE, multiUser(BOB));
      expect(response.statusCode).toBe(404);
    });

    it("skips a chat the user cleared from their history", async () => {
      mockDb.chats = [bobsChat(FILE, { include: false })];
      const response = await download(FILE, multiUser(BOB));
      expect(response.statusCode).toBe(404);
    });

    it("serves a file from an agent reply that is still being written", async () => {
      mockDb.chats = [
        bobsChat(FILE, {
          include: false,
          response: chatResponse(FILE, { text: "", filename: "Q3 deck.pptx" }),
        }),
      ];
      const response = await download(FILE, multiUser(BOB));
      expect(response.statusCode).toBe(200);
    });

    it("skips a chat whose response is not valid JSON", async () => {
      mockDb.chats = [bobsChat(FILE, { response: `{not json ${FILE}` })];
      const response = await download(FILE, multiUser(BOB));
      expect(response.statusCode).toBe(404);
    });
  });

  describe("adversarial input", () => {
    it("rejects a missing filename", async () => {
      const response = await download("", singleUser);
      expect(response.statusCode).toBe(400);
      expect(response.body).toEqual({ error: "Filename is required" });
    });

    it.each([
      "../secret.pptx",
      "..%2Fsecret.pptx",
      `../generated-files/${FILE}`,
      `${FILE}/../../secret.pptx`,
      "pptx-0b5e8f2a.pptx",
      "pptx-0b5e8f2a-3c41-4d6e-9a7b-1f2e3d4c5b6a",
      "pptx-0b5e8f2a-3c41-4d6e-9a7b-1f2e3d4c5b6a.pptx\0.txt",
      "pptx-0b5e8f2a-3c41-4d6e-9a7b-1f2e3d4c5b6a.tar.gz",
      "pptx_0b5e8f2a-3c41-4d6e-9a7b-1f2e3d4c5b6a.pptx",
      "pptx-zzzzzzzz-3c41-4d6e-9a7b-1f2e3d4c5b6a.pptx",
      "/etc/passwd",
      "C:\\Windows\\win.ini",
    ])("rejects %j before touching the database", async (filename) => {
      const response = await download(filename, singleUser);

      expect(response.statusCode).toBe(400);
      expect(response.body).toEqual({ error: "Invalid filename format" });
      expect(WorkspaceChats.where).not.toHaveBeenCalled();
      expect(response.send).not.toHaveBeenCalled();
    });

    it("strips header-injection characters from the display name", async () => {
      mockDb.chats = [
        bobsChat(FILE, {
          response: chatResponse(FILE, {
            filename: 'deck".pptx\r\nSet-Cookie: x=1\\é',
          }),
        }),
      ];
      const response = await download(FILE, singleUser);
      expect(response.headers["Content-Disposition"]).toBe(
        'attachment; filename="deck_.pptx__Set-Cookie: x=1__"'
      );
    });

    it("caps the display name at 255 characters", async () => {
      mockDb.chats = [
        bobsChat(FILE, {
          response: chatResponse(FILE, { filename: "a".repeat(400) }),
        }),
      ];
      const response = await download(FILE, singleUser);
      expect(response.headers["Content-Disposition"]).toBe(
        `attachment; filename="${"a".repeat(255)}"`
      );
    });
  });

  describe("failures", () => {
    it("returns 404 when the file is referenced but missing from storage", async () => {
      const missing = "pptx-11111111-2222-4333-8444-555555555555.pptx";
      mockDb.chats = [bobsChat(missing)];
      const response = await download(missing, singleUser);

      expect(response.statusCode).toBe(404);
      expect(response.body).toEqual({ error: "File not found in storage" });
    });

    it("treats a database error as not found", async () => {
      WorkspaceChats.where.mockRejectedValueOnce(new Error("db down"));
      const response = await download(FILE, singleUser);
      expect(response.statusCode).toBe(404);
    });

    it("returns 500 when reading the file throws", async () => {
      jest
        .spyOn(createFilesLib, "getGeneratedFile")
        .mockRejectedValueOnce(new Error("disk error"));
      const response = await download(FILE, singleUser);

      expect(response.statusCode).toBe(500);
      expect(response.body).toEqual({ error: "Failed to download file" });
    });
  });
});

describe("serveGeneratedImage", () => {
  it("serves the image inline as a PNG", async () => {
    const response = await image(IMAGE, singleUser);

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual(IMAGE_BYTES);
    expect(response.headers["Content-Type"]).toBe("image/png");
    expect(response.headers).not.toHaveProperty("Content-Disposition");
  });

  it("serves the image to the user whose chat generated it", async () => {
    const response = await image(IMAGE, multiUser(BOB));
    expect(response.statusCode).toBe(200);
  });

  it("does not serve the image to another member of the same workspace", async () => {
    const response = await image(IMAGE, multiUser(ALICE));

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      error: "Image not found or access denied",
    });
    expect(response.send).not.toHaveBeenCalled();
  });

  it("does not serve the image when there is no user", async () => {
    const response = await image(IMAGE, multiUser(null));
    expect(response.statusCode).toBe(404);
  });

  it("returns 404 when the image is referenced but missing from storage", async () => {
    const missing = "img-11111111-2222-4333-8444-555555555555.png";
    mockDb.chats = [bobsChat(missing)];
    const response = await image(missing, singleUser);

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({ error: "Image not found in storage" });
  });

  it.each([
    "",
    "../secret.pptx",
    `../generated-images/${IMAGE}`,
    `${IMAGE}/../../secret.pptx`,
    "img-6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f.jpg",
    "img-6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f.png.exe",
    "img-6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f.png\0",
    "pptx-6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f.png",
    "img-6f1c2d3e.png",
    FILE,
  ])("rejects %j before touching the database", async (filename) => {
    const response = await image(filename, singleUser);

    expect(response.statusCode).toBe(400);
    expect(response.body).toEqual({ error: "Invalid filename" });
    expect(WorkspaceChats.where).not.toHaveBeenCalled();
  });

  it("returns 500 when serving the image throws", async () => {
    const response = mockResponse(singleUser);
    response.send.mockImplementationOnce(() => {
      throw new Error("socket closed");
    });
    await serveGeneratedImage(
      { params: { filename: IMAGE }, header: () => null },
      response
    );

    expect(response.statusCode).toBe(500);
    expect(response.body).toEqual({ error: "Failed to serve image" });
  });
});
