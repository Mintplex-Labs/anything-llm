/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage"; // needed for tests to run
const os = require("os");
const path = require("path");
const fs = require("fs");

// Keep downloads out of the real hotdir directory.
jest.mock("../../../utils/constants", () => {
  const actual = jest.requireActual("../../../utils/constants");
  const os = require("os");
  const path = require("path");
  return {
    ...actual,
    WATCH_DIRECTORY: path.join(
      os.tmpdir(),
      "anythingllm-downloadURIToFile-test"
    ),
  };
});

const { downloadURIToFile } = require("../../../utils/downloadURIToFile");

const TEST_WATCH_DIR = path.join(
  os.tmpdir(),
  "anythingllm-downloadURIToFile-test"
);
const encoder = new TextEncoder();
const originalFetch = global.fetch;

const responseWithBody = (
  body,
  { contentType = "application/pdf", ok = true, status = 200 } = {}
) => ({
  ok,
  status,
  statusText: "OK",
  headers: {
    get: (name) =>
      name.toLowerCase() === "content-type" ? contentType : null,
  },
  body,
});

beforeAll(() => {
  fs.rmSync(TEST_WATCH_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEST_WATCH_DIR, { recursive: true });
});

afterAll(() => {
  fs.rmSync(TEST_WATCH_DIR, { recursive: true, force: true });
  global.fetch = originalFetch;
});

afterEach(() => {
  jest.restoreAllMocks();
  global.fetch = originalFetch;
});

describe("downloadURIToFile", () => {
  it("fails when the response body stalls and never sends more data", async () => {
    global.fetch = jest.fn(async () =>
      responseWithBody(
        new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode("partial-bytes"));
            // never close -> simulate a body that stops making progress
          },
        })
      )
    );

    const result = await downloadURIToFile(
      "https://example.com/stalled.pdf",
      10_000,
      60
    );

    expect(result.success).toBe(false);
    expect(result.fileLocation).toBeNull();
    expect(result.reason).toMatch(/stalled/i);
  });

  it("succeeds when the body transfers and closes normally", async () => {
    global.fetch = jest.fn(async () =>
      responseWithBody(
        new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode("hello "));
            controller.enqueue(encoder.encode("world"));
            controller.close();
          },
        })
      )
    );

    const result = await downloadURIToFile(
      "https://example.com/normal.pdf",
      10_000,
      500
    );

    expect(result.success).toBe(true);
    expect(result.reason).toBeNull();
    expect(fs.readFileSync(result.fileLocation, "utf8")).toBe("hello world");
  });

  it("does not abort a slow download while data keeps flowing", async () => {
    global.fetch = jest.fn(async () =>
      responseWithBody(
        new ReadableStream({
          async start(controller) {
            // Three chunks, each gap well below the idle timeout, but the total
            // transfer time exceeds it - the download must still succeed.
            for (let i = 0; i < 3; i++) {
              await new Promise((resolve) => setTimeout(resolve, 30));
              controller.enqueue(encoder.encode(`chunk-${i};`));
            }
            controller.close();
          },
        })
      )
    );

    const result = await downloadURIToFile(
      "https://example.com/slow.pdf",
      10_000,
      80
    );

    expect(result.success).toBe(true);
    expect(fs.readFileSync(result.fileLocation, "utf8")).toBe(
      "chunk-0;chunk-1;chunk-2;"
    );
  });

  it("still enforces the header timeout (unchanged behavior)", async () => {
    global.fetch = jest.fn(
      (_url, { signal } = {}) =>
        new Promise((_resolve, reject) => {
          signal?.addEventListener("abort", () => {
            const error = new Error("The operation was aborted.");
            error.name = "AbortError";
            reject(error);
          });
        })
    );

    const result = await downloadURIToFile(
      "https://example.com/slow-headers.pdf",
      30
    );

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/abort/i);
  });
});