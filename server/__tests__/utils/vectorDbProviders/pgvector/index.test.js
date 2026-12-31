process.env.STORAGE_DIR = __dirname;

const { PGVector: PGVectorClass } = require("../../../../utils/vectorDbProviders/pgvector");

const PGVector = new PGVectorClass();

describe("PGVector.sanitizeForJsonb", () => {
  it("returns null/undefined as-is", () => {
    expect(PGVector.sanitizeForJsonb(null)).toBeNull();
    expect(PGVector.sanitizeForJsonb(undefined)).toBeUndefined();
  });

  it("keeps safe whitespace (tab, LF, CR) and removes disallowed C0 controls", () => {
    const input = "a\u0000\u0001\u0002\tline\ncarriage\rreturn\u001Fend";
    const result = PGVector.sanitizeForJsonb(input);
    // Expect all < 0x20 except 9,10,13 removed; keep letters and allowed whitespace
    expect(result).toBe("a\tline\ncarriage\rreturnend");
  });

  it("removes only disallowed control chars; keeps normal printable chars", () => {
    const input = "Hello\u0000, World! \u0007\u0008\u000B\u000C\u001F";
    const result = PGVector.sanitizeForJsonb(input);
    expect(result).toBe("Hello, World! ");
  });

  it("deeply sanitizes objects", () => {
    const input = {
      plain: "ok",
      bad: "has\u0000nul",
      nested: {
        arr: ["fine", "bad\u0001", { deep: "\u0002oops" }],
      },
    };
    const result = PGVector.sanitizeForJsonb(input);
    expect(result).toEqual({
      plain: "ok",
      bad: "hasnul",
      nested: { arr: ["fine", "bad", { deep: "oops" }] },
    });
  });

  it("deeply sanitizes arrays", () => {
    const input = ["\u0000", 1, true, { s: "bad\u0003" }, ["ok", "\u0004bad"]];
    const result = PGVector.sanitizeForJsonb(input);
    expect(result).toEqual(["", 1, true, { s: "bad" }, ["ok", "bad"]]);
  });

  it("converts Date to ISO string", () => {
    const d = new Date("2020-01-02T03:04:05.000Z");
    expect(PGVector.sanitizeForJsonb(d)).toBe(d.toISOString());
  });

  it("returns primitives unchanged (number, boolean, bigint)", () => {
    expect(PGVector.sanitizeForJsonb(42)).toBe(42);
    expect(PGVector.sanitizeForJsonb(3.14)).toBe(3.14);
    expect(PGVector.sanitizeForJsonb(true)).toBe(true);
    expect(PGVector.sanitizeForJsonb(false)).toBe(false);
    expect(PGVector.sanitizeForJsonb(BigInt(1))).toBe(BigInt(1));
  });

  it("returns symbol unchanged", () => {
    const sym = Symbol("x");
    expect(PGVector.sanitizeForJsonb(sym)).toBe(sym);
  });

  it("does not mutate original objects/arrays", () => {
    const obj = { a: "bad\u0000", nested: { b: "ok" } };
    const arr = ["\u0001", { c: "bad\u0002" }];
    const objCopy = JSON.parse(JSON.stringify(obj));
    const arrCopy = JSON.parse(JSON.stringify(arr));
    const resultObj = PGVector.sanitizeForJsonb(obj);
    const resultArr = PGVector.sanitizeForJsonb(arr);
    // Original inputs remain unchanged
    expect(obj).toEqual(objCopy);
    expect(arr).toEqual(arrCopy);
    // Results are sanitized copies
    expect(resultObj).toEqual({ a: "bad", nested: { b: "ok" } });
    expect(resultArr).toEqual(["", { c: "bad" }]);
  });
});

describe("PGVector.performSimilaritySearch", () => {
  it("rejects with the original error and still closes the connection", async () => {
    const pgvector = new PGVectorClass();
    const client = { end: jest.fn() };
    jest.spyOn(pgvector, "connect").mockResolvedValue(client);
    jest.spyOn(pgvector, "namespaceExists").mockResolvedValue(true);
    const LLMConnector = {
      embedTextInput: jest.fn().mockRejectedValue(new Error("embedder down")),
    };

    await expect(
      pgvector.performSimilaritySearch({
        namespace: "workspace",
        input: "hello",
        LLMConnector,
      })
    ).rejects.toThrow("embedder down");
    expect(client.end).toHaveBeenCalledTimes(1);
  });
});

describe("PGVector.addDocumentToNamespace", () => {
  afterEach(() => jest.restoreAllMocks());

  it("keeps the source ID separate from the new vector ID on a cache hit", async () => {
    const pgvector = new PGVectorClass();
    const { DocumentVectors } = require("../../../../models/vectors");
    const files = require("../../../../utils/files");
    const chunk = {
      id: "old-vector",
      values: [0.1, 0.2],
      metadata: { id: "cached-source", text: "cached text" },
    };
    jest.spyOn(files, "cachedVectorInformation").mockResolvedValue({
      exists: true,
      chunks: [[chunk]],
    });
    jest.spyOn(pgvector, "connect").mockResolvedValue({ end: jest.fn() });
    const write = jest
      .spyOn(pgvector, "updateOrCreateCollection")
      .mockResolvedValue(true);
    const link = jest.spyOn(DocumentVectors, "bulkInsert").mockResolvedValue();

    const result = await pgvector.addDocumentToNamespace(
      "workspace",
      { id: "source", docId: "new-link", pageContent: "cached text" },
      "custom-documents/example.json"
    );

    expect(result.vectorized).toBe(true);
    const [row] = write.mock.calls[0][0].submissions;
    expect(row.metadata).toEqual({ id: "source", text: "cached text" });
    expect(row.id).not.toBe(chunk.id);
    expect(row.id).not.toBe(row.metadata.id);
    expect(link).toHaveBeenCalledWith([{ docId: "new-link", vectorId: row.id }]);
  });
});

describe("PGVector batched writes", () => {
  afterEach(() => jest.restoreAllMocks());

  it("inserts many rows per query and keeps each row's own values", async () => {
    const pgvector = new PGVectorClass();
    const connection = { query: jest.fn().mockResolvedValue({ rows: [] }) };
    const submissions = Array.from({ length: 250 }, (_, i) => ({
      id: `id-${i}`,
      vector: [i, i + 1],
      metadata: { text: `chunk ${i}` },
    }));

    await pgvector.updateOrCreateCollection({
      connection,
      submissions,
      namespace: "workspace",
      dimensions: 2,
    });

    const inserts = connection.query.mock.calls.filter(([sql]) =>
      sql.startsWith("INSERT")
    );
    expect(inserts).toHaveLength(3);

    // Read every row back through its own placeholders
    const written = inserts.flatMap(([sql, values]) =>
      sql
        .match(/\(\$[^)]+\)/g)
        .map((row) => row.match(/\d+/g).map((n) => values[n - 1]))
    );
    expect(written).toEqual(
      submissions.map(({ id, vector, metadata }) => [
        id,
        "workspace",
        JSON.stringify(vector),
        metadata,
      ])
    );
  });

  it("deletes all vectors of a document with one query", async () => {
    const pgvector = new PGVectorClass();
    const { DocumentVectors } = require("../../../../models/vectors");
    const client = { query: jest.fn(), end: jest.fn() };
    jest.spyOn(pgvector, "connect").mockResolvedValue(client);
    jest.spyOn(pgvector, "namespaceExists").mockResolvedValue(true);
    jest
      .spyOn(DocumentVectors, "where")
      .mockResolvedValue([{ vectorId: "a" }, { vectorId: "b" }]);

    expect(await pgvector.deleteDocumentFromNamespace("workspace", "doc")).toBe(
      true
    );
    expect(client.query).toHaveBeenCalledTimes(1);
    expect(client.query.mock.calls[0][1]).toEqual([["a", "b"]]);
  });
});

describe("PGVector vector counts", () => {
  afterEach(() => jest.restoreAllMocks());

  // node-postgres returns COUNT() (a bigint) as a string, eg: "42".
  function mockCount(pgvector, count) {
    const client = {
      query: jest.fn().mockResolvedValue({ rows: [{ count }] }),
      end: jest.fn(),
    };
    jest.spyOn(pgvector, "dbTableExists").mockResolvedValue(true);
    jest.spyOn(pgvector, "connect").mockResolvedValue(client);
    return client;
  }

  it("returns totalVectors and namespaceCount as numbers", async () => {
    const pgvector = new PGVectorClass();
    mockCount(pgvector, "42");

    expect(await pgvector.totalVectors()).toBe(42);
    expect(await pgvector.namespaceCount("workspace")).toBe(42);
  });

  it("returns the namespace vectorCount as a number", async () => {
    const pgvector = new PGVectorClass();
    const client = mockCount(pgvector, "7");

    expect(await pgvector.namespace(client, "workspace")).toEqual({
      name: "workspace",
      vectorCount: 7,
    });
  });

  it("does not delete an empty namespace", async () => {
    const pgvector = new PGVectorClass();
    mockCount(pgvector, "0");
    const drop = jest
      .spyOn(pgvector, "deleteVectorsInNamespace")
      .mockResolvedValue(true);

    const result = await pgvector["delete-namespace"]({
      namespace: "workspace",
    });

    expect(drop).not.toHaveBeenCalled();
    expect(result.message).toBe(
      "Namespace workspace does not exist or has no vectors."
    );
  });
});
