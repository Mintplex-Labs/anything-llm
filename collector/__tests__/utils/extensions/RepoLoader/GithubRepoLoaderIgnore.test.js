/* eslint-env jest, node */
const {
  GithubRepoLoader,
} = require("../../../../utils/extensions/RepoLoader/GithubRepo/RepoLoader/GithubRepoLoader");

const API = "https://api.github.com/repos/owner/repo/contents/";
const RAW = "https://raw.example/";

// owner/repo:
//   README.md
//   src/index.js
//   vendor/a.js
//   vendor/lib/b.js
const tree = {
  "": [
    { name: "README.md", path: "README.md", type: "file", size: 5 },
    { name: "src", path: "src", type: "dir", size: 0 },
    { name: "vendor", path: "vendor", type: "dir", size: 0 },
  ],
  src: [{ name: "index.js", path: "src/index.js", type: "file", size: 5 }],
  vendor: [
    { name: "a.js", path: "vendor/a.js", type: "file", size: 5 },
    { name: "lib", path: "vendor/lib", type: "dir", size: 0 },
  ],
  "vendor/lib": [
    { name: "b.js", path: "vendor/lib/b.js", type: "file", size: 5 },
  ],
};

let listedDirs;
beforeEach(() => {
  listedDirs = [];
  global.fetch = jest.fn(async (url) => {
    if (url.startsWith(RAW))
      return { ok: true, status: 200, text: async () => "content" };
    const dir = decodeURIComponent(url.slice(API.length).split("?")[0]);
    listedDirs.push(dir);
    const entries = (tree[dir] || []).map((entry) => ({
      ...entry,
      download_url: `${RAW}${entry.path}`,
    }));
    return { ok: true, status: 200, json: async () => entries };
  });
});

function loader(ignorePaths) {
  return new GithubRepoLoader("https://github.com/owner/repo", {
    branch: "main",
    recursive: true,
    accessToken: "token",
    ignorePaths,
  });
}

describe("GithubRepoLoader ignorePaths", () => {
  test("does not list the contents of an ignored folder", async () => {
    const docs = await loader(["vendor"]).load();
    expect(docs.map((d) => d.metadata.source).sort()).toEqual([
      "README.md",
      "src/index.js",
    ]);
    expect(listedDirs.sort()).toEqual(["", "src"]);
  });

  test("a folder-only pattern skips the folder too", async () => {
    await loader(["vendor/"]).load();
    expect(listedDirs.sort()).toEqual(["", "src"]);
  });

  test("a pattern for a folder's files still walks the folder", async () => {
    const docs = await loader(["vendor/*.js"]).load();
    expect(docs.map((d) => d.metadata.source).sort()).toEqual([
      "README.md",
      "src/index.js",
      "vendor/lib/b.js",
    ]);
    expect(listedDirs.sort()).toEqual(["", "src", "vendor", "vendor/lib"]);
  });

  test("the stream loader does not list an ignored folder either", async () => {
    const docs = [];
    for await (const doc of loader(["vendor"]).loadAsStream()) docs.push(doc);
    expect(docs.map((d) => d.metadata.source).sort()).toEqual([
      "README.md",
      "src/index.js",
    ]);
    expect(listedDirs.sort()).toEqual(["", "src"]);
  });
});
