/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage"; // needed for tests to run

// The transcript comes from a stubbed loader, so no network access is needed.
jest.mock(
  "../../../../utils/extensions/YoutubeTranscript/YoutubeLoader",
  () => ({ YoutubeLoader: { createFromUrl: jest.fn() } })
);

// Stub the writer and point the documents folder at a temp dir so tests
// leave no stray files in the repo.
jest.mock("../../../../utils/files", () => {
  const actual = jest.requireActual("../../../../utils/files");
  return {
    ...actual,
    writeToServerDocuments: jest.fn(({ data }) => data),
    documentsFolder: require("path").join(
      require("os").tmpdir(),
      "anythingllm-youtube-transcript-tests"
    ),
  };
});

const fs = require("fs");
const {
  YoutubeLoader,
} = require("../../../../utils/extensions/YoutubeTranscript/YoutubeLoader");
const {
  writeToServerDocuments,
  documentsFolder,
} = require("../../../../utils/files");
const {
  loadYouTubeTranscript,
} = require("../../../../utils/extensions/YoutubeTranscript");

const URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const VIDEO = {
  title: "Video title",
  author: "Channel name",
  description: "Video description",
};

beforeEach(() => {
  YoutubeLoader.createFromUrl.mockReturnValue({
    load: async () => [{ pageContent: "the transcript", metadata: VIDEO }],
  });
  writeToServerDocuments.mockClear();
});

afterAll(() => {
  fs.rmSync(documentsFolder, { recursive: true, force: true });
});

describe("loadYouTubeTranscript", () => {
  it("names the document after the video when no metadata is given", async () => {
    const result = await loadYouTubeTranscript({ url: URL });

    expect(result.success).toBe(true);
    const { data } = writeToServerDocuments.mock.calls[0][0];
    expect(data.title).toBe("Video title");
    expect(data.docAuthor).toBe("Channel name");
    expect(data.description).toBe("Video description");
    expect(data.docSource).toBe(URL);
  });

  it("names the document after the video when the metadata is null", async () => {
    const result = await loadYouTubeTranscript({ url: URL, metadata: null });

    expect(result.success).toBe(true);
    const { data } = writeToServerDocuments.mock.calls[0][0];
    expect(data.title).toBe("Video title");
    expect(data.docAuthor).toBe("Channel name");
  });

  it("uses the caller's metadata over the video's own", async () => {
    await loadYouTubeTranscript({
      url: URL,
      metadata: {
        title: "Onboarding talk",
        docAuthor: "HR",
        description: "Week one",
        docSource: "Intranet",
      },
    });

    const { data } = writeToServerDocuments.mock.calls[0][0];
    expect(data.title).toBe("Onboarding talk");
    expect(data.docAuthor).toBe("HR");
    expect(data.description).toBe("Week one");
    expect(data.docSource).toBe("Intranet");
  });

  it("keeps the video's value for each field the metadata leaves out", async () => {
    await loadYouTubeTranscript({
      url: URL,
      metadata: { title: "Onboarding talk" },
    });

    const { data } = writeToServerDocuments.mock.calls[0][0];
    expect(data.title).toBe("Onboarding talk");
    expect(data.docAuthor).toBe("Channel name");
    expect(data.description).toBe("Video description");
    expect(data.docSource).toBe(URL);
  });
});
