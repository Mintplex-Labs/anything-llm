const ignore = require("ignore");
const { isBinaryPath } = require("../../../binaryFiles");

/**
 * The contents API returns at most this many entries for a directory and has no
 * pagination, so a listing of exactly this size is very likely to be truncated.
 * https://docs.github.com/en/rest/repos/contents#get-repository-content
 */
const CONTENTS_API_DIRECTORY_LIMIT = 1000;

const UnknownHandling = {
  Ignore: "ignore",
  Warn: "warn",
  Error: "error",
};

/**
 * Loads the files of a GitHub repository as documents.
 * A replica of LangChain's GithubRepoLoader (@langchain/community@0.2.33,
 * document_loaders/web/github), plus the later upstream fix that URL encodes
 * contents API paths. Used by GitHubRepoLoader in ../index.js.
 */
class GithubRepoLoader {
  /**
   * @param {string} githubUrl - URL of the repository, optionally with /tree/{branch}/{path}
   * @param {Object} [options] - accessToken, baseUrl, apiUrl, branch, recursive, processSubmodules,
   * unknown ("ignore" | "warn" | "error"), ignoreFiles, ignorePaths, verbose, maxConcurrency, maxRetries
   */
  constructor(
    githubUrl,
    {
      accessToken = process.env.GITHUB_ACCESS_TOKEN,
      baseUrl = "https://github.com",
      apiUrl = "https://api.github.com",
      branch = "main",
      recursive = true,
      processSubmodules = false,
      unknown = UnknownHandling.Warn,
      ignoreFiles = [],
      ignorePaths,
      verbose = false,
      maxConcurrency = 2,
      maxRetries = 2,
    } = {}
  ) {
    this.baseUrl = baseUrl;
    this.apiUrl = apiUrl;
    const { owner, repo, path } = this.extractOwnerAndRepoAndPath(githubUrl);
    this.owner = owner;
    this.repo = repo;
    this.initialPath = path;
    this.branch = branch;
    this.recursive = recursive;
    if (processSubmodules && !recursive) {
      throw new Error(
        `Input property "recursive" must be true if "processSubmodules" is true.`
      );
    }
    this.processSubmodules = processSubmodules;
    this.unknown = unknown;
    this.accessToken = accessToken;
    this.ignoreFiles = ignoreFiles;
    this.verbose = verbose;
    this.maxConcurrency = maxConcurrency;
    this.maxRetries = maxRetries;
    this.headers = {
      "User-Agent": "anythingllm",
    };
    this.caller = new AsyncCaller({ maxConcurrency, maxRetries });
    this.ignorePaths = ignorePaths;
    if (ignorePaths) {
      this.ignore = ignore().add(ignorePaths);
    }
    if (this.accessToken) {
      this.headers = {
        ...this.headers,
        Authorization: `Bearer ${this.accessToken}`,
      };
    }
  }

  /**
   * @param {string} url - GitHub URL
   * @returns {{owner: string, repo: string, path: string}}
   */
  extractOwnerAndRepoAndPath(url) {
    const match = url.match(
      new RegExp(`${this.baseUrl}/([^/]+)/([^/]+)(/tree/[^/]+/(.+))?`, "i")
    );
    if (!match) {
      throw new Error("Invalid GitHub URL format.");
    }
    return { owner: match[1], repo: match[2], path: match[4] || "" };
  }

  /**
   * Loads every file of the repository, and of its submodules when processSubmodules is set.
   * @returns {Promise<{pageContent: string, metadata: Object}[]>}
   */
  async load() {
    this.log(
      `Loading documents from ${this.baseUrl}/${this.owner}/${this.repo}/${this.initialPath}...`
    );
    const documents = (await this.processRepo()).map((fileResponse) => ({
      pageContent: fileResponse.contents,
      metadata: fileResponse.metadata,
    }));
    if (this.processSubmodules) {
      await this.getSubmoduleInfo();
      for (const submoduleInfo of this.submoduleInfos) {
        documents.push(...(await this.loadSubmodule(submoduleInfo)));
      }
    }
    return documents;
  }

  /**
   * Same as load(), but yields the documents one at a time.
   */
  async *loadAsStream() {
    this.log(
      `Loading documents from ${this.baseUrl}/${this.owner}/${this.repo}/${this.initialPath}...`
    );
    yield* await this.processRepoAsStream(this.initialPath);
    if (!this.processSubmodules) {
      return;
    }
    await this.getSubmoduleInfo();
    for (const submoduleInfo of this.submoduleInfos) {
      yield* await this.loadSubmoduleAsStream(submoduleInfo);
    }
  }

  /**
   * Reads .gitmodules from the repository root into this.submoduleInfos.
   */
  async getSubmoduleInfo() {
    this.log("Loading info about submodules...");
    const repoFiles = await this.fetchRepoFiles("");
    const gitmodulesFile = repoFiles.filter(
      ({ name }) => name === ".gitmodules"
    )?.[0];
    if (gitmodulesFile) {
      // The whole entry is passed so an entry that came from the git trees API,
      // which has no download_url, is still readable.
      const gitmodulesContent = await this.fetchFileContent(gitmodulesFile);
      this.submoduleInfos = await this.parseGitmodules(gitmodulesContent);
    } else {
      this.submoduleInfos = [];
    }
    this.log(`Found ${this.submoduleInfos.length} submodules:`);
    for (const submoduleInfo of this.submoduleInfos) {
      this.log(JSON.stringify(submoduleInfo));
    }
  }

  /**
   * Parses a .gitmodules file and looks up the current SHA of each submodule.
   * @param {string} gitmodulesContent
   * @returns {Promise<{name: string, path: string, url: string, ref: string}[]>}
   */
  async parseGitmodules(gitmodulesContent) {
    let validGitmodulesContent = gitmodulesContent;
    if (!validGitmodulesContent.endsWith("\n")) {
      validGitmodulesContent += "\n";
    }
    const submodulePattern = /\[submodule "(.*?)"]\n((\s+.*?\s*=\s*.*?\n)*)/g;
    const keyValuePattern = /\s+(.*?)\s*=\s*(.*?)\s/g;
    const submoduleInfos = [];
    for (const [, name, propertyLines] of validGitmodulesContent.matchAll(
      submodulePattern
    )) {
      if (!name || !propertyLines) {
        throw new Error("Could not parse submodule entry");
      }
      const submodulePropertyLines = propertyLines.matchAll(keyValuePattern);
      let path;
      let url;
      for (const [, key, value] of submodulePropertyLines) {
        if (!key || !value) {
          throw new Error(
            `Could not parse key/value pairs for submodule ${name}`
          );
        }
        switch (key) {
          case "path":
            path = value;
            break;
          case "url":
            url = value;
            if (url.endsWith(".git")) {
              url = url.substring(0, url.length - 4);
            }
            break;
          default:
        }
      }
      if (!path || !url) {
        throw new Error(`Missing properties for submodule ${name}`);
      }
      const files = await this.fetchRepoFiles(path);
      const submoduleInfo = {
        name,
        path,
        url,
        ref: files[0].sha,
      };
      submoduleInfos.push(submoduleInfo);
    }
    return submoduleInfos;
  }

  /**
   * Loads a submodule with the same options. Submodules on another host or
   * outside the initial path are skipped.
   */
  async loadSubmodule(submoduleInfo) {
    if (!submoduleInfo.url.startsWith(this.baseUrl)) {
      this.log(`Ignoring external submodule ${submoduleInfo.url}.`);
      return [];
    } else if (!submoduleInfo.path.startsWith(this.initialPath)) {
      this.log(
        `Ignoring submodule ${submoduleInfo.url}, as it is not on initial path.`
      );
      return [];
    } else {
      this.log(
        `Accessing submodule ${submoduleInfo.name} (${submoduleInfo.url})...`
      );
      return new GithubRepoLoader(submoduleInfo.url, {
        accessToken: this.accessToken,
        apiUrl: this.apiUrl,
        baseUrl: this.baseUrl,
        branch: submoduleInfo.ref,
        recursive: this.recursive,
        processSubmodules: this.processSubmodules,
        unknown: this.unknown,
        ignoreFiles: this.ignoreFiles,
        ignorePaths: this.ignorePaths,
        verbose: this.verbose,
        maxConcurrency: this.maxConcurrency,
        maxRetries: this.maxRetries,
      }).load();
    }
  }

  /**
   * Same as loadSubmodule(), but yields the documents one at a time.
   */
  async *loadSubmoduleAsStream(submoduleInfo) {
    if (!submoduleInfo.url.startsWith(this.baseUrl)) {
      this.log(`Ignoring external submodule ${submoduleInfo.url}.`);
      yield* [];
    }
    if (!submoduleInfo.path.startsWith(this.initialPath)) {
      this.log(
        `Ignoring submodule ${submoduleInfo.url}, as it is not on initial path.`
      );
      yield* [];
    }
    this.log(
      `Accessing submodule ${submoduleInfo.name} (${submoduleInfo.url})...`
    );
    const submoduleLoader = new GithubRepoLoader(submoduleInfo.url, {
      accessToken: this.accessToken,
      baseUrl: this.baseUrl,
      apiUrl: this.apiUrl,
      branch: submoduleInfo.ref,
      recursive: this.recursive,
      processSubmodules: this.processSubmodules,
      unknown: this.unknown,
      ignoreFiles: this.ignoreFiles,
      ignorePaths: this.ignorePaths,
      verbose: this.verbose,
      maxConcurrency: this.maxConcurrency,
      maxRetries: this.maxRetries,
    });
    yield* await submoduleLoader.processRepoAsStream(submoduleInfo.path);
  }

  /**
   * Binary files are always ignored. ignorePaths, when set, take precedence over ignoreFiles.
   * Folders matched by ignorePaths are skipped entirely, so their contents are never fetched.
   * @param {string} path
   * @param {string} fileType - "file" | "dir" | "symlink" | "submodule"
   * @returns {boolean}
   */
  shouldIgnore(path, fileType) {
    if (fileType !== "dir" && isBinaryPath(path)) {
      return true;
    }
    if (this.ignore !== undefined) {
      // Folders get a trailing slash so folder-only patterns such as "docs/" match them.
      return this.ignore.ignores(fileType === "dir" ? `${path}/` : path);
    }
    return (
      fileType !== "dir" &&
      this.ignoreFiles.some((pattern) => {
        if (typeof pattern === "string") {
          return path === pattern;
        }
        try {
          return pattern.test(path);
        } catch {
          throw new Error(`Unknown ignore file pattern: ${pattern}`);
        }
      })
    );
  }

  /**
   * Fetches a file's content. A failed fetch is handled by handleError and
   * gives empty contents.
   * @returns {Promise<{contents: string, metadata: {source: string, repository: string, branch: string}}>}
   */
  async fetchFileContentWrapper(file) {
    const fileContent = await this.fetchFileContent(file).catch((error) => {
      this.handleError(`Failed wrap file content: ${file}, ${error}`);
    });
    return {
      contents: fileContent || "",
      metadata: {
        source: file.path,
        repository: `${this.baseUrl}/${this.owner}/${this.repo}`,
        branch: this.branch,
      },
    };
  }

  /**
   * Maps the files of a directory to content fetches, walking into
   * subdirectories when recursive is set. Submodules (files of size 0) are skipped.
   */
  async getCurrentDirectoryFilePromises(files) {
    const currentDirectoryFilePromises = [];
    const currentDirectoryDirectoryPromises = [];
    for (const file of files) {
      if (this.shouldIgnore(file.path, file.type)) {
        continue;
      }
      if (file.type === "file" && file.size === 0) {
        continue;
      }
      if (file.type !== "dir") {
        try {
          currentDirectoryFilePromises.push(this.fetchFileContentWrapper(file));
        } catch (e) {
          this.handleError(`Failed to fetch file content: ${file.path}, ${e}`);
        }
      } else if (this.recursive) {
        currentDirectoryDirectoryPromises.push(
          this.processDirectory(file.path)
        );
      }
    }
    const curDirDirectories = await Promise.all(
      currentDirectoryDirectoryPromises
    );
    return [...currentDirectoryFilePromises, ...curDirDirectories.flat()];
  }

  /**
   * Fetches every file under initialPath.
   */
  async processRepo() {
    try {
      const files = await this.fetchRepoFiles(this.initialPath);
      const currentDirectoryFilePromises =
        await this.getCurrentDirectoryFilePromises(files);
      return Promise.all(currentDirectoryFilePromises);
    } catch (error) {
      this.handleError(
        `Failed to process directory: ${this.initialPath}, ${error}`
      );
      return Promise.reject(error);
    }
  }

  /**
   * Same as processRepo(), but yields the documents one at a time.
   * @param {string} path
   */
  async *processRepoAsStream(path) {
    const files = await this.fetchRepoFiles(path);
    for (const file of files) {
      if (this.shouldIgnore(file.path, file.type)) {
        continue;
      }
      if (file.type === "file") {
        try {
          const fileResponse = await this.fetchFileContentWrapper(file);
          yield {
            pageContent: fileResponse.contents,
            metadata: fileResponse.metadata,
          };
        } catch (error) {
          this.handleError(
            `Failed to fetch file content: ${file.path}, ${error}`
          );
        }
      } else if (this.recursive) {
        yield* await this.processDirectoryAsStream(file.path);
      }
    }
  }

  /**
   * @param {string} path
   */
  async processDirectory(path) {
    try {
      const files = await this.fetchRepoFiles(path);
      return this.getCurrentDirectoryFilePromises(files);
    } catch (error) {
      this.handleError(`Failed to process directory: ${path}, ${error}`);
      return Promise.reject(error);
    }
  }

  /**
   * Same as processDirectory(), but yields the documents one at a time.
   * @param {string} path
   */
  async *processDirectoryAsStream(path) {
    const files = await this.fetchRepoFiles(path);
    for (const file of files) {
      if (this.shouldIgnore(file.path, file.type)) {
        continue;
      }
      if (file.type === "file") {
        try {
          const fileResponse = await this.fetchFileContentWrapper(file);
          yield {
            pageContent: fileResponse.contents,
            metadata: fileResponse.metadata,
          };
        } catch {
          this.handleError(`Failed to fetch file content: ${file.path}`);
        }
      } else if (this.recursive) {
        yield* await this.processDirectoryAsStream(file.path);
      }
    }
  }

  /**
   * Lists a directory through the contents API. A file path gives a single entry.
   * Directories the contents API truncates are relisted through the git trees API.
   * @param {string} path
   * @returns {Promise<Object[]>}
   */
  async fetchRepoFiles(path) {
    const url = `${this.apiUrl}/repos/${this.owner}/${
      this.repo
    }/contents/${encodeURIComponent(path)}?ref=${encodeURIComponent(
      this.branch
    )}`;
    const entries = await this.caller.call(async () => {
      this.log(`Fetching ${url}`);
      const response = await fetch(url, { headers: this.headers });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          `Unable to fetch repository files: ${
            response.status
          } ${JSON.stringify(data)}`
        );
      }
      if (Array.isArray(data)) {
        return data;
      } else {
        return [data];
      }
    });

    // Done outside the call above so two truncated directories cannot deadlock
    // each other against the caller's concurrency limit.
    if (entries.length < CONTENTS_API_DIRECTORY_LIMIT) return entries;
    this.log(
      `Directory ${
        path || "/"
      } came back with the contents API maximum of ${CONTENTS_API_DIRECTORY_LIMIT} entries - relisting it through the git trees API.`
    );
    return this.#fetchDirectoryFromTree(path, entries);
  }

  /**
   * Relists one directory through the git trees API, which is not capped at 1000
   * entries, and appends whatever the contents API listing was missing. The contents
   * API entries are kept as they are so their download_url is still used - only the
   * entries past the cap have to be read through the git blobs API. Falls back to the
   * truncated contents API listing if the tree cannot be read.
   * @param {string} path
   * @param {Object[]} contentsApiEntries - the possibly truncated contents API listing
   * @returns {Promise<Object[]>}
   */
  async #fetchDirectoryFromTree(path, contentsApiEntries) {
    const treeish = `${encodePathSegments(this.branch)}${
      path ? `:${encodePathSegments(path)}` : ""
    }`;
    const url = `${this.apiUrl}/repos/${this.owner}/${this.repo}/git/trees/${treeish}`;
    let tree = null;
    try {
      tree = await this.caller.call(async () => {
        this.log(`Fetching ${url}`);
        const response = await fetch(url, { headers: this.headers });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            `Unable to list repository directory: ${
              response.status
            } ${JSON.stringify(data)}`
          );
        }
        return data;
      });
    } catch (error) {
      this.handleError(
        `Failed to list directory through the git trees API: ${path}, ${error}`
      );
      return contentsApiEntries;
    }

    if (!Array.isArray(tree?.tree)) {
      console.warn(
        `[GitHub Loader]: Tree response for ${
          path || "/"
        } held no tree - files past the first ${CONTENTS_API_DIRECTORY_LIMIT} will be missing.`
      );
      return contentsApiEntries;
    }
    if (tree.truncated) {
      console.warn(
        `[GitHub Loader]: Tree response for ${
          path || "/"
        } was truncated by the server - some files will still be missing.`
      );
    }

    const listed = new Set(contentsApiEntries.map((entry) => entry.path));
    const missing = tree.tree
      .map((object) => ({
        name: object.path,
        path: path ? `${path}/${object.path}` : object.path,
        sha: object.sha,
        size: object.size ?? 0,
        // A tree object is either a directory or something the contents API would
        // have listed as a file - submodules and symlinks included, which downstream
        // skips on size or reads as text exactly as it does through the contents API.
        type: object.type === "tree" ? "dir" : "file",
        // Tree objects carry no download_url - fetchFileContent falls back to git_url.
        download_url: null,
        git_url: object.url,
      }))
      .filter((entry) => !listed.has(entry.path));
    this.log(
      `Found ${missing.length} entries in ${
        path || "/"
      } that the contents API did not return.`
    );
    return [...contentsApiEntries, ...missing];
  }

  /**
   * @param {{download_url: ?string, git_url: ?string}} file
   * @returns {Promise<string>}
   */
  async fetchFileContent(file) {
    return this.caller.call(async () => {
      // Entries that came from the git trees API have no download_url, so their
      // blob is read through the git blobs API instead.
      const url = file.download_url || file.git_url;
      this.log(`Fetching ${url}`);
      const response = await fetch(url, {
        headers: file.download_url
          ? this.headers
          : { ...this.headers, Accept: "application/vnd.github.raw" },
      });
      // Without this a rate limit or permission error body would be stored as the
      // file's text. fetchFileContentWrapper turns the throw into a warning and an
      // empty document, which the caller skips.
      if (!response.ok) {
        throw new Error(
          `Unable to fetch file content: ${response.status} ${url}`
        );
      }
      return response.text();
    });
  }

  /**
   * Ignores, warns or throws, depending on the unknown option.
   * @param {string} message
   */
  handleError(message) {
    switch (this.unknown) {
      case UnknownHandling.Ignore:
        break;
      case UnknownHandling.Warn:
        console.warn(message);
        break;
      case UnknownHandling.Error:
        throw new Error(message);
      default:
        throw new Error(`Unknown unknown handling: ${this.unknown}`);
    }
  }

  /**
   * @param {string} message - logged only when verbose is set
   */
  log(message) {
    if (this.verbose) {
      console.log(message);
    }
  }
}

/**
 * Encodes a path or ref for use inside a URL path, keeping the separators intact.
 * @param {string} value
 * @returns {string}
 */
function encodePathSegments(value) {
  return String(value).split("/").map(encodeURIComponent).join("/");
}

/**
 * The part of LangChain's AsyncCaller (@langchain/core) this loader uses:
 * calls run at most maxConcurrency at a time, in order, and each is retried
 * up to maxRetries times with the same backoff as p-retry@4.
 */
class AsyncCaller {
  constructor({ maxConcurrency, maxRetries }) {
    this.maxConcurrency = maxConcurrency ?? Infinity;
    this.maxRetries = maxRetries ?? 6;
    this.running = 0;
    this.queue = [];
  }

  call(callable) {
    return new Promise((resolve, reject) => {
      this.queue.push(() => this.#withRetries(callable).then(resolve, reject));
      this.#next();
    });
  }

  #next() {
    if (this.running >= this.maxConcurrency || this.queue.length === 0) return;
    this.running++;
    this.queue
      .shift()()
      .finally(() => {
        this.running--;
        this.#next();
      });
  }

  async #withRetries(callable) {
    const errors = [];
    for (let attempt = 0; ; attempt++) {
      try {
        return await callable();
      } catch (error) {
        // p-retry does not retry a TypeError, which is what fetch throws on network errors.
        if (error instanceof TypeError) throw error;
        errors.push(error);
        if (attempt >= this.maxRetries) throw mostFrequentError(errors);
        const delay = Math.round((1 + Math.random()) * 1000 * 2 ** attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
}

/**
 * Same pick as the retry package: the error whose message came up most, the latest on a tie.
 */
function mostFrequentError(errors) {
  const counts = {};
  let main = null;
  let mainCount = 0;
  for (const error of errors) {
    counts[error.message] = (counts[error.message] || 0) + 1;
    if (counts[error.message] >= mainCount) {
      main = error;
      mainCount = counts[error.message];
    }
  }
  return main;
}

module.exports = { GithubRepoLoader };
