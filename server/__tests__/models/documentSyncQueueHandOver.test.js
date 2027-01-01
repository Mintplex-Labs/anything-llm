/* eslint-env jest */
// Uses a real SQLite database because the queue is removed by a foreign key cascade.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const storage = fs.mkdtempSync(path.join(os.tmpdir(), "sync-queue-"));
const originalEnv = { ...process.env };
Object.assign(process.env, {
  DATABASE_URL: `file:${path.join(storage, "test.db")}`,
  DISABLE_TELEMETRY: "true",
});

jest.mock("../../utils/BackgroundWorkers", () => ({}));
jest.mock("../../utils/helpers", () => ({
  getVectorDbClass: () => ({ deleteDocumentsFromNamespace: async () => true }),
}));

const prisma = require("../../utils/prisma");
const { Document } = require("../../models/documents");
const { DocumentSyncQueue } = require("../../models/documentSyncQueue");

const docpath = "custom-documents/url-pricing.json";
let support;
let sales;

const addTo = (workspace) =>
  prisma.workspace_documents.create({
    data: {
      docId: `pricing-${workspace.slug}`,
      filename: "url-pricing.json",
      docpath,
      workspaceId: workspace.id,
    },
  });

beforeAll(() => {
  const server = path.resolve(__dirname, "../..");
  execFileSync(
    process.execPath,
    [require.resolve("prisma/build/index.js"), "migrate", "deploy"],
    { cwd: server, env: process.env, stdio: "ignore" }
  );
}, 30_000);

beforeEach(async () => {
  await prisma.workspace_documents.deleteMany();
  await prisma.workspaces.deleteMany();
  support = await prisma.workspaces.create({
    data: { name: "Support", slug: "support" },
  });
  sales = await prisma.workspaces.create({
    data: { name: "Sales", slug: "sales" },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
  process.env = originalEnv;
  fs.rmSync(storage, { recursive: true, force: true });
});

describe("removing a watched document from the workspace that holds its queue", () => {
  it.each([
    [
      "the document is removed",
      () => Document.removeDocuments(support, [docpath]),
    ],
    [
      "the workspace is deleted",
      () => Document.delete({ workspaceId: support.id }),
    ],
  ])("keeps syncing the other workspace when %s", async (_, remove) => {
    const queue = await DocumentSyncQueue.watch(await addTo(support));
    // Added after the watch started, so this copy is not flagged as watched yet.
    const remaining = await addTo(sales);

    await remove();

    expect(await DocumentSyncQueue.where()).toEqual([
      { ...queue, workspaceDocId: remaining.id },
    ]);
    expect(await Document.get({ id: remaining.id })).toMatchObject({
      watched: true,
    });

    await DocumentSyncQueue.unwatch(remaining);
    expect(await DocumentSyncQueue.count()).toBe(0);
  });

  it("drops the queue once no workspace has the document", async () => {
    await DocumentSyncQueue.watch(await addTo(support));
    await addTo(sales);

    await Document.removeDocuments(support, [docpath]);
    await Document.removeDocuments(sales, [docpath]);

    expect(await DocumentSyncQueue.count()).toBe(0);
  });
});
