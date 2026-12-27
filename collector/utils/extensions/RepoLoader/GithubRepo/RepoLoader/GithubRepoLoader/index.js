const ignore = require("ignore");
const binaryExtensions = require("./binaryExtensions.json");

const UnknownHandling = {
  Ignore: "ignore",
  Warn: "warn",
  Error: "error",
};

// Same list as binary-extensions@2.3.0.
const extensions = new Set(binaryExtensions);

function isBinaryPath(name) {
  return extensions.has(name.split(".").pop().toLowerCase());
}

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
      const gitmodulesContent = await this.fetchFileContent({
        download_url: gitmodulesFile.download_url,
      });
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
   * @param {string} path
   * @returns {Promise<Object[]>}
   */
  async fetchRepoFiles(path) {
    const url = `${this.apiUrl}/repos/${this.owner}/${
      this.repo
    }/contents/${encodeURIComponent(path)}?ref=${encodeURIComponent(
      this.branch
    )}`;
    return this.caller.call(async () => {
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
  }

  /**
   * @param {{download_url: string}} file
   * @returns {Promise<string>}
   */
  async fetchFileContent(file) {
    return this.caller.call(async () => {
      this.log(`Fetching ${file.download_url}`);
      const response = await fetch(file.download_url, {
        headers: this.headers,
      });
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
