/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage";

// The resync module pulls in the generic link scraper at require-time.
jest.mock("../../../../processLink", () => ({
  getLinkText: jest.fn(),
}));

// Stubbed so the options the recursive loader is constructed with can be asserted.
jest.mock(
  "../../../../utils/extensions/RepoLoader/GithubRepo/RepoLoader/GithubRepoLoader",
  () => ({
    GithubRepoLoader: jest.fn().mockImplementation(() => ({
      load: jest.fn().mockResolvedValue([]),
    })),
  })
);

// Only `fetchGithubFile` is stubbed - `generateChunkSource` stays real for the round trip.
jest.mock("../../../../utils/extensions/RepoLoader/GithubRepo", () => {
  const actual = jest.requireActual(
    "../../../../utils/extensions/RepoLoader/GithubRepo"
  );
  return { ...actual, fetchGithubFile: jest.fn() };
});

const GitHubRepoLoader = require("../../../../utils/extensions/RepoLoader/GithubRepo/RepoLoader");
const {
  GithubRepoLoader: GithubLoader,
} = require("../../../../utils/extensions/RepoLoader/GithubRepo/RepoLoader/GithubRepoLoader");
const {
  generateChunkSource,
  fetchGithubFile,
} = require("../../../../utils/extensions/RepoLoader/GithubRepo");
const { fetchGithubFile: realFetchGithubFile } = jest.requireActual(
  "../../../../utils/extensions/RepoLoader/GithubRepo"
);
const { EncryptionWorker } = require("../../../../utils/EncryptionWorker");
const resyncHandlers = require("../../../../extensions/resync");

const jsonResponse = (body) => ({
  ok: true,
  status: 200,
  statusText: "OK",
  headers: { get: () => null },
  json: async () => body,
});

const errorResponse = (status, statusText = "Error") => ({
  ok: false,
  status,
  statusText,
  headers: { get: () => null },
  json: async () => ({}),
});

/**
 * Stands up a fake GitHub REST v3 API over `fetch` so no network access is required.
 * The handlers key off the endpoint path only - never the host.
 */
function mockGithubApi({
  branches = [{ name: "main" }],
  branchStatus = 200,
  defaultBranch = "main",
  repoStatus = 200,
  files = {},
  octocatStatus = 200,
} = {}) {
  return jest.spyOn(global, "fetch").mockImplementation(async (url) => {
    const { pathname, searchParams } = new URL(url);
    const endpoint = pathname.replace(/^\/api\/v3/, "");

    if (endpoint === "/octocat")
      return octocatStatus === 200
        ? jsonResponse({})
        : errorResponse(octocatStatus, "Unauthorized");

    if (endpoint.endsWith("/branches")) {
      if (branchStatus !== 200) return errorResponse(branchStatus);
      return jsonResponse(
        Number(searchParams.get("page")) === 0 ? branches : []
      );
    }

    if (/^\/repos\/[^/]+\/[^/]+$/.test(endpoint)) {
      if (repoStatus !== 200) return errorResponse(repoStatus);
      return jsonResponse({ default_branch: defaultBranch });
    }

    const contents = endpoint.match(/\/repos\/[^/]+\/[^/]+\/contents\/(.+)$/);
    if (contents) {
      const filePath = decodeURIComponent(contents[1]);
      if (!(filePath in files)) return errorResponse(404, "Not Found");
      return jsonResponse({
        // The contents API wraps base64 at 60 characters.
        content: Buffer.from(files[filePath])
          .toString("base64")
          .replace(/.{60}/g, "$&\n"),
      });
    }

    return errorResponse(404, "Not Found");
  });
}

/** Every URL `fetch` was called with during a test. */
const requestedUrls = (fetchMock) => fetchMock.mock.calls.map(([url]) => url);

afterEach(() => {
  jest.restoreAllMocks();
  GithubLoader.mockClear();
  fetchGithubFile.mockReset();
});

describe("GitHubRepoLoader apiBase resolution", () => {
  test("a public github.com url still resolves to the public api root", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/Mintplex-Labs/anything-llm",
    });
    await loader.init();

    expect(loader.ready).toBe(true);
    expect(loader.apiBase).toBe("https://api.github.com");
    expect(loader.author).toBe("Mintplex-Labs");
    expect(loader.project).toBe("anything-llm");
  });

  test("the www. alias of github.com is not mistaken for an enterprise host", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://www.github.com/org/repo",
    });
    await loader.init();

    expect(loader.apiBase).toBe("https://api.github.com");
  });

  test("a GitHub Enterprise Server host resolves to the /api/v3 root", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
    });
    await loader.init();

    expect(loader.ready).toBe(true);
    expect(loader.apiBase).toBe("https://github.mycompany.com/api/v3");
    expect(loader.author).toBe("org");
    expect(loader.project).toBe("repo");
  });

  test("an Enterprise Server host keeps its port and http scheme", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "http://github.mycompany.com:8443/org/repo",
    });
    await loader.init();

    expect(loader.apiBase).toBe("http://github.mycompany.com:8443/api/v3");
    expect(loader.author).toBe("org");
    expect(loader.project).toBe("repo");
  });

  test("a GHE.com data residency url resolves to its dedicated api subdomain", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://octocorp.ghe.com/org/repo",
    });
    await loader.init();

    expect(loader.apiBase).toBe("https://api.octocorp.ghe.com");
    expect(loader.author).toBe("org");
    expect(loader.project).toBe("repo");
  });

  test("an api.* host is already an api root and is never suffixed with /api/v3", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://api.octocorp.ghe.com/org/repo",
    });
    await loader.init();

    expect(loader.apiBase).toBe("https://api.octocorp.ghe.com");
  });

  test("a trailing slash does not produce a doubled separator or an empty project", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo/",
    });
    await loader.init();

    expect(loader.apiBase).toBe("https://github.mycompany.com/api/v3");
    expect(loader.author).toBe("org");
    expect(loader.project).toBe("repo");
  });

  test("extra path segments beyond {author}/{project} are ignored when parsing", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo/tree/main/src",
    });
    await loader.init();

    expect(loader.apiBase).toBe("https://github.mycompany.com/api/v3");
    expect(loader.author).toBe("org");
    expect(loader.project).toBe("repo");
  });

  test("a .git suffix is stripped from an Enterprise Server url", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo.git",
    });
    await loader.init();

    expect(loader.project).toBe("repo");
    expect(loader.apiBase).toBe("https://github.mycompany.com/api/v3");
  });
});

describe("GitHubRepoLoader url rejection", () => {
  test("a url without a project segment leaves the loader un-ready", async () => {
    const fetchMock = mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org",
    });
    await loader.init();

    expect(loader.ready).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("a non-http protocol leaves the loader un-ready", async () => {
    const fetchMock = mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "ssh://github.mycompany.com/org/repo",
    });
    await loader.init();

    expect(loader.ready).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("a malformed url leaves the loader un-ready and makes no api calls", async () => {
    const fetchMock = mockGithubApi();
    const loader = new GitHubRepoLoader({ repo: "not-a-url" });
    await loader.init();

    expect(loader.ready).toBe(false);
    expect(loader.apiBase).toBe("https://api.github.com");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("GitHubRepoLoader default branch", () => {
  // Shaped like mrdoob/three.js: default branch `dev`, release-only `master`.
  const threeBranches = [{ name: "master" }, { name: "r150" }, { name: "dev" }];

  test("getRepoBranches lists the repository default branch first", async () => {
    mockGithubApi({ branches: threeBranches, defaultBranch: "dev" });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/mrdoob/three.js",
    });

    expect(await loader.getRepoBranches()).toEqual(["dev", "master", "r150"]);
  });

  test("getRepoBranches reads the default branch from the enterprise api root", async () => {
    const fetchMock = mockGithubApi({
      branches: [{ name: "main" }, { name: "trunk" }],
      defaultBranch: "trunk",
    });
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
    });

    expect(await loader.getRepoBranches()).toEqual(["trunk", "main"]);
    expect(requestedUrls(fetchMock)).toContain(
      "https://github.mycompany.com/api/v3/repos/org/repo"
    );
  });

  test.each([404, 500])(
    "getRepoBranches puts main or master first when the metadata request returns %i",
    async (repoStatus) => {
      mockGithubApi({ branches: threeBranches, repoStatus });
      const loader = new GitHubRepoLoader({
        repo: "https://github.com/mrdoob/three.js",
      });

      expect(await loader.getRepoBranches()).toEqual(["master", "r150", "dev"]);
    }
  );

  test("getRepoBranches ignores a default branch missing from the branch list", async () => {
    mockGithubApi({ branches: threeBranches, defaultBranch: "gone" });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/mrdoob/three.js",
    });

    expect(await loader.getRepoBranches()).toEqual(["master", "r150", "dev"]);
  });

  test("getRepoBranches skips the metadata request when no branches load", async () => {
    const fetchMock = mockGithubApi({ branchStatus: 403 });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/org/repo",
    });

    expect(await loader.getRepoBranches()).toEqual([]);
    expect(requestedUrls(fetchMock)).not.toContain(
      "https://api.github.com/repos/org/repo"
    );
  });

  test("init keeps an existing branch without requesting repository metadata", async () => {
    const fetchMock = mockGithubApi({
      branches: threeBranches,
      defaultBranch: "dev",
    });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/mrdoob/three.js",
      branch: "master",
    });
    await loader.init();

    expect(loader.branch).toBe("master");
    expect(requestedUrls(fetchMock)).not.toContain(
      "https://api.github.com/repos/mrdoob/three.js"
    );
  });

  test.each([undefined, "", "deleted-branch"])(
    "init assigns the default branch when the branch is %p",
    async (branch) => {
      mockGithubApi({ branches: threeBranches, defaultBranch: "dev" });
      const loader = new GitHubRepoLoader({
        repo: "https://github.com/mrdoob/three.js",
        branch,
      });
      await loader.init();

      expect(loader.ready).toBe(true);
      expect(loader.branch).toBe("dev");
    }
  );

  test("init uses the default branch even when the branch list cannot load", async () => {
    mockGithubApi({ branchStatus: 403, defaultBranch: "dev" });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/mrdoob/three.js",
      branch: "main",
    });
    await loader.init();

    expect(loader.branch).toBe("dev");
  });

  test.each([
    [[{ name: "main" }, { name: "legacy" }], "main"],
    [[{ name: "master" }, { name: "legacy" }], "master"],
    [[], "master"],
  ])(
    "init falls back when the metadata request fails (branches %j -> %s)",
    async (branches, expected) => {
      mockGithubApi({ branches, repoStatus: 500 });
      const loader = new GitHubRepoLoader({
        repo: "https://github.com/org/repo",
      });
      await loader.init();

      expect(loader.branch).toBe(expected);
    }
  );

  test("an invalid token is dropped before the branch list is requested", async () => {
    const fetchMock = mockGithubApi({ octocatStatus: 401 });
    jest.spyOn(console, "error").mockImplementation(() => {});
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/org/repo",
      accessToken: "ghp_expired",
    });
    await loader.init();

    const branchCall = fetchMock.mock.calls.find(([url]) =>
      url.includes("/branches")
    );
    expect(branchCall[1].headers.Authorization).toBeUndefined();
  });
});

describe("GitHubRepoLoader request urls", () => {
  test("github.com requests are byte for byte what they were before", async () => {
    const fetchMock = mockGithubApi({ files: { "README.md": "# hello" } });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/org/repo",
      branch: "main",
      accessToken: "ghp_token",
    });
    await loader.init();
    await loader.fetchSingleFile("README.md");

    expect(requestedUrls(fetchMock)).toContain(
      "https://api.github.com/octocat"
    );
    expect(requestedUrls(fetchMock)).toContain(
      "https://api.github.com/repos/org/repo/branches?per_page=100&page=0"
    );
    expect(requestedUrls(fetchMock)).toContain(
      "https://api.github.com/repos/org/repo/contents/README.md?ref=main"
    );
  });

  test.each(["feature/#42-login", "fix/a&b", "release+1"])(
    "file requests send the whole branch name %s as the ref",
    async (branch) => {
      const fetchMock = mockGithubApi({
        branches: [{ name: "main" }, { name: branch }],
        files: { "README.md": "# hello" },
      });
      const loader = new GitHubRepoLoader({
        repo: "https://github.com/org/repo",
        branch,
      });
      await loader.init();
      await loader.fetchSingleFile("README.md");

      const fileRefs = requestedUrls(fetchMock)
        .map((url) => new URL(url))
        .filter(({ pathname }) => pathname.includes("/contents/"))
        .map(({ searchParams }) => searchParams.get("ref"));
      expect(fileRefs).toEqual([branch]);
    }
  );

  test.each(["feature/#42-login", "fix/a&b", "release+1"])(
    "repository imports send the whole branch name %s as the ref",
    async (branch) => {
      const { GithubRepoLoader: ActualGithubLoader } = jest.requireActual(
        "../../../../utils/extensions/RepoLoader/GithubRepo/RepoLoader/GithubRepoLoader"
      );
      const fetchMock = jest
        .spyOn(global, "fetch")
        .mockImplementation(async (url) =>
          new URL(url).pathname.includes("/contents/")
            ? jsonResponse([
                {
                  type: "file",
                  path: "README.md",
                  size: 7,
                  download_url: "https://raw.example.com/README.md",
                },
              ])
            : { ok: true, status: 200, text: async () => "# hello" }
        );

      const docs = await new ActualGithubLoader("https://github.com/org/repo", {
        branch,
        maxRetries: 0,
      }).load();

      expect(docs.map((doc) => doc.pageContent)).toEqual(["# hello"]);
      const listingRefs = requestedUrls(fetchMock)
        .map((url) => new URL(url))
        .filter(({ pathname }) => pathname.includes("/contents/"))
        .map(({ searchParams }) => searchParams.get("ref"));
      expect(listingRefs).toEqual([branch]);
    }
  );

  test.each([
    ["docs/a#b.md", "docs/a%23b.md"],
    ["docs/a?b.md", "docs/a%3Fb.md"],
    ["docs/literal%23.md", "docs/literal%2523.md"],
    ["docs#v1/a?b.md", "docs%23v1/a%3Fb.md"],
    ["docs/read me.md", "docs/read%20me.md"],
  ])(
    "file requests preserve the path %s",
    async (filePath, encodedFilePath) => {
      const branch = "feature/#42-login";
      const fetchMock = mockGithubApi({
        branches: [{ name: branch }],
        files: { [filePath]: "# requested file" },
      });
      const loader = new GitHubRepoLoader({
        repo: "https://github.com/org/repo",
        branch,
      });
      await loader.init();

      await expect(loader.fetchSingleFile(filePath)).resolves.toBe(
        "# requested file"
      );
      expect(requestedUrls(fetchMock)).toContain(
        `https://api.github.com/repos/org/repo/contents/${encodedFilePath}?ref=feature%2F%2342-login`
      );
    }
  );

  test("an Enterprise Server host uses the same endpoint paths under /api/v3", async () => {
    const fetchMock = mockGithubApi({ files: { "README.md": "# hello" } });
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
      branch: "main",
      accessToken: "ghp_token",
    });
    await loader.init();
    await loader.fetchSingleFile("README.md");

    expect(requestedUrls(fetchMock)).toContain(
      "https://github.mycompany.com/api/v3/octocat"
    );
    expect(requestedUrls(fetchMock)).toContain(
      "https://github.mycompany.com/api/v3/repos/org/repo/branches?per_page=100&page=0"
    );
    expect(requestedUrls(fetchMock)).toContain(
      "https://github.mycompany.com/api/v3/repos/org/repo/contents/README.md?ref=main"
    );
  });

  test("a GHE.com host uses the same endpoint paths under its api subdomain", async () => {
    const fetchMock = mockGithubApi({ files: { "README.md": "# hello" } });
    const loader = new GitHubRepoLoader({
      repo: "https://octocorp.ghe.com/org/repo",
      branch: "main",
    });
    await loader.init();
    await loader.fetchSingleFile("README.md");

    expect(requestedUrls(fetchMock)).toContain(
      "https://api.octocorp.ghe.com/repos/org/repo/branches?per_page=100&page=0"
    );
    expect(requestedUrls(fetchMock)).toContain(
      "https://api.octocorp.ghe.com/repos/org/repo/contents/README.md?ref=main"
    );
  });

  test("getRepoBranches targets the enterprise host without a prior init call", async () => {
    const fetchMock = mockGithubApi({
      branches: [{ name: "legacy" }, { name: "main" }],
    });
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
    });
    const branches = await loader.getRepoBranches();

    expect(branches[0]).toBe("main");
    expect(branches.sort()).toEqual(["legacy", "main"]);
    requestedUrls(fetchMock).forEach((url) =>
      expect(url.startsWith("https://github.mycompany.com/api/v3/")).toBe(true)
    );
  });

  test("a file fetched from an enterprise host is decoded from the api response", async () => {
    mockGithubApi({ files: { "src/index.js": "console.log('hi');" } });
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
      branch: "main",
    });
    await loader.init();

    await expect(loader.fetchSingleFile("src/index.js")).resolves.toBe(
      "console.log('hi');"
    );
  });
});

describe("GitHubRepoLoader recursive loader options", () => {
  test("github.com keeps the upstream loader on its default hosts", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/org/repo",
      branch: "main",
    });
    await loader.init();
    await loader.recursiveLoader();

    const [repoUrl, options] = GithubLoader.mock.calls[0];
    expect(repoUrl).toBe("https://github.com/org/repo");
    expect(options.baseUrl).toBe("https://github.com");
    expect(options.apiUrl).toBe("https://api.github.com");
  });

  test("an Enterprise Server repo points the upstream loader at its own hosts", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
      branch: "main",
    });
    await loader.init();
    await loader.recursiveLoader();

    const [repoUrl, options] = GithubLoader.mock.calls[0];
    expect(repoUrl).toBe("https://github.mycompany.com/org/repo");
    expect(options.baseUrl).toBe("https://github.mycompany.com");
    expect(options.apiUrl).toBe("https://github.mycompany.com/api/v3");
  });

  test("a GHE.com repo separates its browse host from its api host", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://octocorp.ghe.com/org/repo",
      branch: "main",
    });
    await loader.init();
    await loader.recursiveLoader();

    const [, options] = GithubLoader.mock.calls[0];
    expect(options.baseUrl).toBe("https://octocorp.ghe.com");
    expect(options.apiUrl).toBe("https://api.octocorp.ghe.com");
  });

  test.each(["?tab=readme-ov-file", "#readme"])(
    "a url copied with %s gives the upstream loader the bare repo url",
    async (suffix) => {
      mockGithubApi();
      const loader = new GitHubRepoLoader({
        repo: `https://github.com/org/repo${suffix}`,
        branch: "main",
      });
      await loader.init();
      await loader.recursiveLoader();

      const [repoUrl] = GithubLoader.mock.calls[0];
      expect(repoUrl).toBe("https://github.com/org/repo");
    }
  );

  test("recursiveLoader refuses to run before init", async () => {
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
    });

    await expect(loader.recursiveLoader()).rejects.toThrow(
      "[GitHub Loader]: not in ready state!"
    );
  });
});

describe("GitHubRepoLoader access token validation", () => {
  test("a token rejected by an enterprise instance is dropped and the loader stays ready", async () => {
    mockGithubApi({ octocatStatus: 401 });
    jest.spyOn(console, "error").mockImplementation(() => {});
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
      accessToken: "ghp_expired",
    });
    await loader.init();

    expect(loader.ready).toBe(true);
    expect(loader.accessToken).toBeNull();
  });

  test("no token means no validation request is made at all", async () => {
    const fetchMock = mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
    });
    await loader.init();

    expect(requestedUrls(fetchMock)).not.toContain(
      "https://github.mycompany.com/api/v3/octocat"
    );
  });
});

describe("GitHub chunkSource round trip", () => {
  const encryptionWorker = new EncryptionWorker(
    Buffer.alloc(32, 7).toString("base64")
  );

  const mockResponse = () => {
    const json = jest.fn();
    return {
      json,
      response: {
        locals: { encryptionWorker },
        status: jest.fn(() => ({ json })),
      },
    };
  };

  test("an enterprise host survives encode then decode so resync stays on it", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.mycompany.com/org/repo",
      branch: "main",
      accessToken: "ghp_token",
    });
    await loader.init();

    const chunkSource = generateChunkSource(
      loader,
      { metadata: { source: "src/index.js" } },
      encryptionWorker
    );
    expect(chunkSource.startsWith("github://")).toBe(true);

    fetchGithubFile.mockResolvedValue({
      success: true,
      reason: null,
      content: "console.log('hi');",
    });
    const { response, json } = mockResponse();
    await resyncHandlers.github({ chunkSource }, response);

    expect(fetchGithubFile).toHaveBeenCalledWith({
      repoUrl: "https://github.mycompany.com/org/repo",
      branch: "main",
      accessToken: "ghp_token",
      sourceFilePath: "src/index.js",
    });
    expect(json).toHaveBeenCalledWith({
      success: true,
      content: "console.log('hi');",
    });
  });

  test("an http enterprise host keeps its scheme and port through a resync", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "http://github.mycompany.com:8443/org/repo",
      branch: "main",
    });
    await loader.init();

    const chunkSource = generateChunkSource(
      loader,
      { metadata: { source: "src/index.js" } },
      encryptionWorker
    );

    fetchGithubFile.mockResolvedValue({
      success: true,
      reason: null,
      content: "console.log('hi');",
    });
    const { response } = mockResponse();
    await resyncHandlers.github({ chunkSource }, response);

    expect(fetchGithubFile).toHaveBeenCalledWith(
      expect.objectContaining({
        repoUrl: "http://github.mycompany.com:8443/org/repo",
      })
    );
  });

  test("a chunkSource stored before the protocol was recorded still resyncs over https", async () => {
    const legacy = `github://https://github.com/org/repo?payload=${encryptionWorker.encrypt(
      JSON.stringify({
        owner: "org",
        project: "repo",
        branch: "main",
        path: "README.md",
        pat: null,
      })
    )}`;

    fetchGithubFile.mockResolvedValue({
      success: true,
      reason: null,
      content: "# hello",
    });
    const { response } = mockResponse();
    await resyncHandlers.github({ chunkSource: legacy }, response);

    expect(fetchGithubFile).toHaveBeenCalledWith(
      expect.objectContaining({ repoUrl: "https://github.com/org/repo" })
    );
  });

  test("a public github.com repo round trips unchanged", async () => {
    mockGithubApi();
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/org/repo",
      branch: "main",
    });
    await loader.init();

    const chunkSource = generateChunkSource(
      loader,
      { metadata: { source: "README.md" } },
      encryptionWorker
    );

    fetchGithubFile.mockResolvedValue({
      success: true,
      reason: null,
      content: "# hello",
    });
    const { response } = mockResponse();
    await resyncHandlers.github({ chunkSource }, response);

    expect(fetchGithubFile).toHaveBeenCalledWith(
      expect.objectContaining({
        repoUrl: "https://github.com/org/repo",
        sourceFilePath: "README.md",
      })
    );
  });
});

describe("GitHubRepoLoader single file decoding", () => {
  let fetchMock;

  afterEach(() => {
    fetchMock?.mockRestore();
    jest.clearAllMocks();
  });

  async function fetchFile(contents) {
    fetchMock = mockGithubApi({ files: { "README.md": contents } });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/acme/demo",
      branch: "main",
    });
    await loader.init();
    fetchMock.mockClear();
    return loader.fetchSingleFile("README.md");
  }

  const omittedContent = {
    type: "file",
    size: 4234910,
    encoding: "none",
    content: "",
  };

  async function fetchWithMetadata(metadata, rawResponse) {
    const branch = "docs/v2";
    fetchMock = mockGithubApi({ branches: [{ name: branch }] });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/acme/demo",
      branch,
      accessToken: "ghp_token",
    });
    await loader.init();
    fetchMock.mockClear().mockResolvedValueOnce(jsonResponse(metadata));
    if (rawResponse) fetchMock.mockResolvedValueOnce(rawResponse);
    return loader.fetchSingleFile("words.txt");
  }

  test("requests raw text on the same ref when GitHub omits inline content", async () => {
    const raw = new Response("café 東京");
    await expect(fetchWithMetadata(omittedContent, raw)).resolves.toBe(
      "café 東京"
    );

    const url =
      "https://api.github.com/repos/acme/demo/contents/words.txt?ref=docs%2Fv2";
    expect(requestedUrls(fetchMock)).toEqual([url, url]);
    const [[, first], [, second]] = fetchMock.mock.calls;
    expect(second.headers).toEqual({
      ...first.headers,
      Authorization: "Bearer ghp_token",
      Accept: "application/vnd.github.raw+json",
    });
  });

  test("returns null without reading a failed raw response as file text", async () => {
    const raw = new Response("Forbidden", { status: 403 });
    await expect(fetchWithMetadata(omittedContent, raw)).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(raw.bodyUsed).toBe(false);
  });

  test("does not request raw text for an empty file", async () => {
    const empty = { ...omittedContent, size: 0 };
    await expect(fetchWithMetadata(empty)).resolves.toBe("");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("keeps accented, CJK, and astral characters intact", async () => {
    await expect(fetchFile("café 東京 😀")).resolves.toBe("café 東京 😀");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("keeps a multi-byte character whose bytes straddle a base64 line break", async () => {
    // 60 base64 chars hold 45 bytes, so the 3 bytes of 東 span the line break.
    const contents = `${"a".repeat(44)}東京`;
    await expect(fetchFile(contents)).resolves.toBe(contents);
  });

  test("drops a leading byte order mark, as the initial import does", async () => {
    await expect(fetchFile("﻿first line")).resolves.toBe("first line");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("leaves plain ascii unchanged", async () => {
    await expect(fetchFile("console.log('hi');")).resolves.toBe(
      "console.log('hi');"
    );
  });

  test("resolves to null when the file is gone from the repo", async () => {
    fetchMock = mockGithubApi({ files: {} });
    const loader = new GitHubRepoLoader({
      repo: "https://github.com/acme/demo",
      branch: "main",
    });
    await loader.init();

    await expect(loader.fetchSingleFile("README.md")).resolves.toBeNull();
  });
});

describe("fetchGithubFile branch handling", () => {
  test("fails instead of syncing from the default branch when the watched branch was deleted", async () => {
    const fetchMock = mockGithubApi({
      branches: [{ name: "main" }],
      defaultBranch: "main",
      files: { "README.md": "default branch content" },
    });

    await expect(
      realFetchGithubFile({
        repoUrl: "https://github.com/acme/widgets",
        branch: "deleted-branch",
        sourceFilePath: "README.md",
      })
    ).resolves.toEqual({
      success: false,
      content: null,
      reason: 'Branch "deleted-branch" no longer exists in this repository.',
    });
    expect(
      requestedUrls(fetchMock).some((url) => url.includes("/contents/"))
    ).toBe(false);
  });

  test("still uses the default branch when no branch was stored", async () => {
    mockGithubApi({
      branches: [{ name: "main" }],
      defaultBranch: "main",
      files: { "README.md": "default branch content" },
    });

    await expect(
      realFetchGithubFile({
        repoUrl: "https://github.com/acme/widgets",
        sourceFilePath: "README.md",
      })
    ).resolves.toEqual({
      success: true,
      reason: null,
      content: "default branch content",
    });
  });
});

describe("GithubRepoLoader contents API directory limit", () => {
  const actualLoader = (options = {}) => {
    const { GithubRepoLoader: ActualGithubLoader } = jest.requireActual(
      "../../../../utils/extensions/RepoLoader/GithubRepo/RepoLoader/GithubRepoLoader"
    );
    return new ActualGithubLoader("https://github.com/org/repo", {
      branch: "main",
      maxRetries: 0,
      ...options,
    });
  };

  /** A contents API listing entry, whose `path` is the full path from the repo root. */
  const contentsEntry = (path) => ({
    name: path.split("/").pop(),
    type: "file",
    path,
    size: path.length,
    download_url: `https://raw.example.com/${path}`,
  });

  /** A git tree object, whose `path` is only the entry's own name. */
  const blobEntry = (name) => ({
    path: name,
    mode: "100644",
    type: "blob",
    sha: `sha-${name}`,
    size: name.length,
    url: `https://api.github.com/repos/org/repo/git/blobs/sha-${name}`,
  });

  const names = (count, prefix = "") =>
    Array.from({ length: count }, (_, i) => `${prefix}file-${i}.md`);

  /**
   * Fake API where `listed` is what the contents API returns for `dir`, and `tree`
   * is what the git trees API returns for it. Everything under `download_url` comes
   * back as "raw <path>" and everything from the blobs API as "blob <sha>".
   */
  const mockApi = ({
    listed,
    tree,
    dir = "",
    treeResponse,
    blobStatus = 200,
  }) =>
    jest.spyOn(global, "fetch").mockImplementation(async (url) => {
      const { pathname } = new URL(url);
      if (pathname.includes("/contents/"))
        return jsonResponse(
          pathname.endsWith(`/contents/${encodeURIComponent(dir)}`)
            ? listed
            : []
        );
      if (pathname.includes("/git/trees/"))
        return treeResponse ?? jsonResponse({ tree, truncated: false });
      if (pathname.includes("/git/blobs/"))
        return blobStatus === 200
          ? {
              ok: true,
              status: 200,
              text: async () => `blob ${pathname.split("/").pop()}`,
            }
          : errorResponse(blobStatus);
      return { ok: true, status: 200, text: async () => `raw ${pathname}` };
    });

  const sources = (docs) => docs.map((doc) => doc.metadata.source);

  test("a listing below the limit is used as-is and no tree is requested", async () => {
    const fetchMock = mockApi({
      listed: [contentsEntry("README.md"), contentsEntry("LICENSE")],
      tree: [],
    });

    const docs = await actualLoader().load();

    expect(sources(docs)).toEqual(["README.md", "LICENSE"]);
    expect(
      requestedUrls(fetchMock).some((url) => url.includes("/git/trees/"))
    ).toBe(false);
  });

  test("a directory truncated at 1000 entries is completed from the git trees API", async () => {
    const all = names(1002);
    const fetchMock = mockApi({
      listed: all.slice(0, 1000).map(contentsEntry),
      tree: all.map(blobEntry),
    });

    const docs = await actualLoader().load();

    expect(docs).toHaveLength(1002);
    expect(sources(docs)).toEqual(all);
    expect(requestedUrls(fetchMock)).toContain(
      "https://api.github.com/repos/org/repo/git/trees/main"
    );
  });

  test("only the entries past the cap are read through the git blobs API", async () => {
    const all = names(1002);
    const fetchMock = mockApi({
      listed: all.slice(0, 1000).map(contentsEntry),
      tree: all.map(blobEntry),
    });

    const docs = await actualLoader().load();

    const blobCalls = fetchMock.mock.calls.filter(([url]) =>
      url.includes("/git/blobs/")
    );
    expect(blobCalls).toHaveLength(2);
    expect(blobCalls[0][1].headers.Accept).toBe("application/vnd.github.raw");
    expect(docs[0].pageContent).toBe("raw /file-0.md");
    expect(docs[1001].pageContent).toBe("blob sha-file-1001.md");
  });

  test("a truncated subdirectory is relisted with its own path in the treeish", async () => {
    const all = names(1002, "big/");
    const fetchMock = jest
      .spyOn(global, "fetch")
      .mockImplementation(async (url) => {
        const { pathname } = new URL(url);
        if (pathname.endsWith("/contents/"))
          return jsonResponse([
            { name: "big", type: "dir", path: "big", size: 0 },
          ]);
        if (pathname.includes("/contents/"))
          return jsonResponse(all.slice(0, 1000).map(contentsEntry));
        if (pathname.includes("/git/trees/"))
          return jsonResponse({
            tree: all.map((path) => blobEntry(path.split("/").pop())),
            truncated: false,
          });
        if (pathname.includes("/git/blobs/"))
          return { ok: true, status: 200, text: async () => "blob" };
        return { ok: true, status: 200, text: async () => "raw" };
      });

    const docs = await actualLoader().load();

    expect(sources(docs)).toEqual(all);
    expect(requestedUrls(fetchMock)).toContain(
      "https://api.github.com/repos/org/repo/git/trees/main:big"
    );
  });

  test.each([
    ["fix/#141405", "fix/%23141405"],
    ["release+1", "release%2B1"],
  ])(
    "the whole branch name %s survives in the treeish",
    async (branch, encoded) => {
      const all = names(1001);
      const fetchMock = mockApi({
        listed: all.slice(0, 1000).map(contentsEntry),
        tree: all.map(blobEntry),
      });

      await actualLoader({ branch }).load();

      expect(requestedUrls(fetchMock)).toContain(
        `https://api.github.com/repos/org/repo/git/trees/${encoded}`
      );
    }
  );

  test("a submodule found through the tree is skipped, not fetched as a file", async () => {
    const all = names(1000);
    const fetchMock = mockApi({
      listed: all.map(contentsEntry),
      tree: [
        ...all.map(blobEntry),
        // A git tree reports a submodule as a commit object with no url and no size.
        { path: "vendored", mode: "160000", type: "commit", sha: "sha-sub" },
      ],
    });

    const docs = await actualLoader().load();

    expect(sources(docs)).toEqual(all);
    expect(requestedUrls(fetchMock).every((url) => !!url)).toBe(true);
  });

  test("a blob the API refuses is not stored as the file's content", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
    const all = names(1001);
    mockApi({
      listed: all.slice(0, 1000).map(contentsEntry),
      tree: all.map(blobEntry),
      blobStatus: 403,
    });

    const docs = await actualLoader().load();

    expect(docs).toHaveLength(1001);
    expect(docs[1000]).toEqual({
      pageContent: "",
      metadata: {
        source: "file-1000.md",
        repository: "https://github.com/org/repo",
        branch: "main",
      },
    });
  });

  test("the truncated listing is kept when the git trees API fails", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const all = names(1000);
    const fetchMock = mockApi({
      listed: all.map(contentsEntry),
      tree: [],
      treeResponse: errorResponse(404, "Not Found"),
    });

    const docs = await actualLoader().load();

    expect(sources(docs)).toEqual(all);
    expect(
      requestedUrls(fetchMock).some((url) => url.includes("/git/trees/"))
    ).toBe(true);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "Failed to list directory through the git trees API"
      )
    );
  });

  test("a server side truncated tree is reported instead of passing silently", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const all = names(1001);
    mockApi({
      listed: all.slice(0, 1000).map(contentsEntry),
      tree: [],
      treeResponse: jsonResponse({
        tree: all.map(blobEntry),
        truncated: true,
      }),
    });

    const docs = await actualLoader().load();

    expect(docs).toHaveLength(1001);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("was truncated by the server")
    );
  });
});
