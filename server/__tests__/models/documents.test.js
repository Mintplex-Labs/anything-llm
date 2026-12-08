/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "workspace-docs-"));
process.env.STORAGE_DIR = storageDir;

jest.mock("../../utils/prisma", () => ({
  workspace_documents: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    delete: jest.fn(),
  },
  document_vectors: { findMany: jest.fn(), deleteMany: jest.fn() },
}));
jest.mock("../../utils/helpers", () => ({
  getVectorDbClass: () => mockVectorDb,
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../endpoints/utils", () => ({}));
jest.mock("../../utils/http", () => ({}));
jest.mock("../../utils/chats", () => ({}));

const prisma = require("../../utils/prisma");
const { Document } = require("../../models/documents");
const { LanceDb } = require("../../utils/vectorDbProviders/lance");
const mockVectorDb = new LanceDb();

afterAll(() => fs.rmSync(storageDir, { recursive: true, force: true }));

it("removes every embedding of a file from just the selected workspace", async () => {
  const docpath = "custom-documents/handbook.txt-e64b.json";
  const notes = "custom-documents/notes.txt-913c.json";
  const documents = [
    { id: 1, docId: "handbook-first-save", workspaceId: 1, docpath },
    { id: 2, docId: "handbook-second-save", workspaceId: 1, docpath },
    { id: 3, docId: "handbook-other-workspace", workspaceId: 2, docpath },
    { id: 4, docId: "notes-single-save", workspaceId: 1, docpath: notes },
  ];
  const findDocuments = ({ where }) =>
    documents.filter(
      (doc) =>
        doc.docpath === where.docpath && doc.workspaceId === where.workspaceId
    );
  prisma.workspace_documents.findMany.mockImplementation(findDocuments);
  prisma.workspace_documents.findFirst.mockImplementation(
    (query) => findDocuments(query)[0]
  );
  prisma.document_vectors.findMany.mockImplementation(({ where }) => [
    { vectorId: `${where.docId}-chunk` },
  ]);

  const { client } = await mockVectorDb.connect();
  const recordsFor = (workspaceId) =>
    documents
      .filter((doc) => doc.workspaceId === workspaceId)
      .map((doc) => ({ id: `${doc.docId}-chunk`, vector: [1, 0] }));
  await client.createTable("first", recordsFor(1));
  await client.createTable("second", recordsFor(2));

  await Document.removeDocuments({ id: 1, slug: "first" }, [docpath, notes]);

  expect(await mockVectorDb.namespaceCount("first")).toBe(0);
  expect(await mockVectorDb.namespaceCount("second")).toBe(1);
  expect(
    prisma.workspace_documents.delete.mock.calls.map(([{ where }]) => where.id)
  ).toEqual([1, 2, 4]);
  expect(
    prisma.document_vectors.deleteMany.mock.calls.map(
      ([{ where }]) => where.docId
    )
  ).toEqual([
    "handbook-first-save",
    "handbook-second-save",
    "notes-single-save",
  ]);
});
