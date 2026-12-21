/**
 * @typedef {Object} RepoLoaderArgs
 * @property {string} repo - The GitHub repository URL. Can be github.com, a GitHub
 * Enterprise Server instance, or a GHE.com data-residency subdomain.
 * @property {string} [branch] - The branch to load from (optional).
 * @property {string} [accessToken] - GitHub access token for authentication (optional).
 * @property {string[]} [ignorePaths] - Array of paths to ignore when loading (optional).
 */

/**
 * @class
 * @classdesc Loads and manages GitHub repository content.
 */
class GitHubRepoLoader {
  /**
   * Creates an instance of RepoLoader.
   * @param {RepoLoaderArgs} [args] - The configuration options.
   * @returns {GitHubRepoLoader}
   */
  constructor(args = {}) {
    this.ready = false;
    this.repo = this.#processRepoUrl(args?.repo);
    this.branch = args?.branch;
    this.accessToken = args?.accessToken || null;
    this.ignorePaths = args?.ignorePaths || [];

    this.apiBase = "https://api.github.com";
    this.author = null;
    this.project = null;
    this.branches = [];
  }

  /**
   * Processes a repository URL to ensure it is in the correct format
   * - keep only the origin and path, dropping any query or hash
   * - remove the .git suffix if present
   * - ensure the url is valid
   * @param {string} repoUrl - The repository URL to process.
   * @returns {string|null} The processed repository URL, or null if the URL is invalid.
   */
  #processRepoUrl(repoUrl) {
    if (!repoUrl) return repoUrl;
    try {
      const url = new URL(repoUrl);
      return `${url.origin}${url.pathname.replace(/\.git$/, "")}`;
    } catch (e) {
      console.error(
        `[GitHub Loader]: Error processing repository URL ${this.repo}: ${e.message}`
      );
      return repoUrl;
    }
  }

  /**
   * Resolves the REST API root for the host the repository lives on. Every flavor
   * of GitHub serves the same REST API v3 endpoints - only the root differs.
   * - github.com -> https://api.github.com
   * - GHE.com data residency -> https://api.{subdomain}.ghe.com
   * - GitHub Enterprise Server -> {origin}/api/v3
   * @param {URL} url - The parsed repository URL.
   * @returns {string} The API root, without a trailing slash.
   */
  #resolveApiBase(url) {
    if (["github.com", "www.github.com"].includes(url.hostname))
      return "https://api.github.com";
    // Checked before .ghe.com so an api.* host is never doubled up.
    if (url.hostname.startsWith("api.")) return url.origin;
    if (url.hostname.endsWith(".ghe.com"))
      return `${url.protocol}//api.${url.host}`;
    return `${url.origin}/api/v3`;
  }

  /**
   * Validates the GitHub URL format.
   * - ensure the url is valid and http(s)
   * - ensure the pathname is in the format of {host}/{author}/{project}
   * - sets the apiBase, author and project properties of class instance
   * @returns {boolean} True if the URL is valid, false otherwise.
   */
  #validGithubUrl() {
    try {
      const url = new URL(this.repo);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        console.log(
          `[GitHub Loader]: Invalid GitHub URL provided! Protocol must be http or https. Got ${url.protocol}`
        );
        return false;
      }

      // Assume the url is in the format of {host}/{author}/{project}
      // Remove the first slash from the pathname so we can split it properly.
      const [author, project, ..._rest] = url.pathname.slice(1).split("/");
      if (!author || !project) {
        console.log(
          `[GitHub Loader]: Invalid GitHub URL provided! URL must be in the format of '{host}/{author}/{project}'. Got ${url.pathname}`
        );
        return false;
      }

      this.apiBase = this.#resolveApiBase(url);
      this.author = author;
      this.project = project;
      return true;
    } catch (e) {
      console.log(
        `[GitHub Loader]: Invalid GitHub URL provided! Error: ${e.message}`
      );
      return false;
    }
  }

  // Ensure the branch provided actually exists and if it does not or has not
  // been set auto-assign to the repository default branch.
  async #validBranch() {
    await this.#validateAccessToken(); // Ensure API access token is valid for pre-flight
    await this.#fetchBranches();
    if (!!this.branch && this.branches.includes(this.branch)) return;

    console.log(
      "[GitHub Loader]: Branch not set! Auto-assigning to a default branch."
    );
    const defaultBranch = await this.fetchDefaultBranch();
    if (defaultBranch) {
      this.branch = defaultBranch;
    } else {
      this.branch = this.branches.includes("main") ? "main" : "master";
    }
    console.log(`[GitHub Loader]: Branch auto-assigned to ${this.branch}.`);
    return;
  }

  async #validateAccessToken() {
    if (!this.accessToken) return;
    const valid = await fetch(`${this.apiBase}/octocat`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(res.statusText);
        return res.ok;
      })
      .catch((e) => {
        console.error(
          "Invalid GitHub Access Token provided! Access token will not be used",
          e.message
        );
        return false;
      });

    if (!valid) this.accessToken = null;
    return;
  }

  /**
   * Initializes the RepoLoader instance.
   * @returns {Promise<RepoLoader>} The initialized RepoLoader instance.
   */
  async init() {
    if (!this.#validGithubUrl()) return;
    await this.#validBranch();
    await this.#validateAccessToken();
    this.ready = true;
    return this;
  }

  /**
   * Recursively loads the repository content.
   * @returns {Promise<Array<Object>>} An array of loaded documents.
   * @throws {Error} If the RepoLoader is not in a ready state.
   */
  async recursiveLoader() {
    if (!this.ready) throw new Error("[GitHub Loader]: not in ready state!");
    const { GithubRepoLoader: GithubLoader } = require("./GithubRepoLoader");

    if (this.accessToken)
      console.log(
        `[GitHub Loader]: Access token set! Recursive loading enabled!`
      );

    const loader = new GithubLoader(this.repo, {
      baseUrl: new URL(this.repo).origin,
      apiUrl: this.apiBase,
      branch: this.branch,
      recursive: !!this.accessToken, // Recursive will hit rate limits.
      maxConcurrency: 5,
      unknown: "warn",
      accessToken: this.accessToken,
      ignorePaths: this.ignorePaths,
      verbose: true,
    });

    const docs = await loader.load();
    return docs;
  }

  // Sort branches so the repository default branch is at the top of the result,
  // since the first branch is the one preselected in the UI. When the default
  // branch is unknown, main or master is shown at the top instead.
  #branchPrefSort(branches = [], defaultBranch = null) {
    if (defaultBranch && branches.includes(defaultBranch))
      return [defaultBranch, ...branches.filter((b) => b !== defaultBranch)];

    const preferredSort = ["main", "master"];
    return branches.reduce((acc, branch) => {
      if (preferredSort.includes(branch)) return [branch, ...acc];
      return [...acc, branch];
    }, []);
  }

  /**
   * Retrieves the default branch of the repository from its metadata.
   * @returns {Promise<string|null>} The default branch name, or null if it could not be resolved.
   */
  async fetchDefaultBranch() {
    return fetch(`${this.apiBase}/repos/${this.author}/${this.project}`, {
      method: "GET",
      headers: {
        ...(this.accessToken
          ? { Authorization: `Bearer ${this.accessToken}` }
          : {}),
        "X-GitHub-Api-Version": "2022-11-28",
      },
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error(`Invalid request to Github API: ${res.statusText}`);
      })
      .then((metadata) => metadata?.default_branch || null)
      .catch((err) => {
        console.log(`RepoLoader.fetchDefaultBranch`, err);
        return null;
      });
  }

  /**
   * Retrieves all branches for the repository, with the default branch first.
   * @returns {Promise<string[]>} An array of branch names.
   */
  async getRepoBranches() {
    if (!this.#validGithubUrl() || !this.author || !this.project) return [];
    await this.#validateAccessToken(); // Ensure API access token is valid for pre-flight
    await this.#fetchBranches();
    if (this.branches.length === 0) return [];

    const defaultBranch = await this.fetchDefaultBranch();
    return this.#branchPrefSort(this.branches, defaultBranch);
  }

  /**
   * Pages through the branches endpoint and stores every branch name on `this.branches`.
   * @returns {Promise<void>}
   */
  async #fetchBranches() {
    let page = 0;
    let polling = true;
    const branches = [];

    while (polling) {
      console.log(`Fetching page ${page} of branches for ${this.project}`);
      await fetch(
        `${this.apiBase}/repos/${this.author}/${this.project}/branches?per_page=100&page=${page}`,
        {
          method: "GET",
          headers: {
            ...(this.accessToken
              ? { Authorization: `Bearer ${this.accessToken}` }
              : {}),
            "X-GitHub-Api-Version": "2022-11-28",
          },
        }
      )
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error(`Invalid request to Github API: ${res.statusText}`);
        })
        .then((branchObjects) => {
          polling = branchObjects.length > 0;
          branches.push(branchObjects.map((branch) => branch.name));
          page++;
        })
        .catch((err) => {
          polling = false;
          console.log(`RepoLoader.branches`, err);
        });
    }

    this.branches = [...new Set(branches.flat())];
  }

  /**
   * Fetches the content of a single file from the repository.
   * @param {string} sourceFilePath - The path to the file in the repository.
   * @returns {Promise<string|null>} The content of the file, or null if fetching fails.
   */
  async fetchSingleFile(sourceFilePath) {
    try {
      const encodedFilePath = String(sourceFilePath)
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/");
      const url = `${this.apiBase}/repos/${this.author}/${
        this.project
      }/contents/${encodedFilePath}?ref=${encodeURIComponent(this.branch)}`;
      const fetchContents = async (accept) => {
        const res = await fetch(url, {
          method: "GET",
          headers: {
            Accept: accept,
            "X-GitHub-Api-Version": "2022-11-28",
            ...(!!this.accessToken
              ? { Authorization: `Bearer ${this.accessToken}` }
              : {}),
          },
        });
        if (!res.ok)
          throw new Error(`Failed to fetch from Github API: ${res.statusText}`);
        return res;
      };

      const response = await fetchContents("application/vnd.github+json");
      const json = await response.json();
      if (json.hasOwnProperty("status") || !json.hasOwnProperty("content"))
        throw new Error(json?.message || "missing content");

      // GitHub leaves `content` empty (encoding "none") for files over 1 MB,
      // so those have to be fetched again as raw text.
      const contentOmitted = json.encoding === "none" && json.size > 0;
      if (contentOmitted) {
        const raw = await fetchContents("application/vnd.github.raw+json");
        return await raw.text();
      }

      // TextDecoder also strips a leading BOM, matching the `response.text()`
      // decode the initial import uses.
      return new TextDecoder("utf-8").decode(
        Buffer.from(json.content, "base64")
      );
    } catch (e) {
      console.error(`RepoLoader.fetchSingleFile`, e);
      return null;
    }
  }
}

module.exports = GitHubRepoLoader;
