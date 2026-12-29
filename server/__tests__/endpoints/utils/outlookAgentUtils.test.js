/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");

jest.mock("../../../utils/middleware/validatedRequest", () => ({
  validatedRequest: (_req, _res, next) => next(),
}));

jest.mock("../../../utils/middleware/multiUserProtected", () => ({
  isSingleUserMode: (_req, _res, next) => next(),
}));

const mockConfigStore = { value: {} };

jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: {
    getValueOrFallback: jest.fn(async () =>
      JSON.stringify(mockConfigStore.value)
    ),
    updateSettings: jest.fn(async (updates) => {
      if (updates.outlook_agent_config) {
        mockConfigStore.value = JSON.parse(updates.outlook_agent_config);
      }
      return { error: null };
    }),
    delete: jest.fn(async () => {
      mockConfigStore.value = {};
      return true;
    }),
  },
}));

const outlookLib = require("../../../utils/agents/aibitat/plugins/outlook/lib");
const {
  outlookAgentEndpoints,
  OAUTH_STATE_TTL_MS,
} = require("../../../endpoints/utils/outlookAgentUtils");

function startTestServer({ trustProxy = false } = {}) {
  const app = express();
  if (trustProxy) app.set("trust proxy", trustProxy);
  app.use(bodyParser.json());
  const apiRouter = express.Router();
  outlookAgentEndpoints(apiRouter);
  app.use("/api", apiRouter);

  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
      });
    });
  });
}

function closeServer(server) {
  if (typeof server.closeAllConnections === "function")
    server.closeAllConnections();
  return new Promise((resolve) => server.close(resolve));
}

describe("Outlook agent OAuth endpoints", () => {
  let server;
  let baseUrl;
  let exchangeSpy;

  beforeEach(async () => {
    mockConfigStore.value = {};
    outlookLib.reset();
    exchangeSpy = jest
      .spyOn(outlookLib, "exchangeCodeForToken")
      .mockResolvedValue({ success: true });
    ({ server, baseUrl } = await startTestServer());
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    await closeServer(server);
  });

  async function requestAuthUrl(headers = {}) {
    const res = await fetch(
      `${baseUrl}/api/admin/agent-skills/outlook/auth-url`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          clientId: "test-client-id",
          clientSecret: "test-client-secret",
          authType: "common",
        }),
      }
    );
    const json = await res.json();
    return { status: res.status, json };
  }

  async function requestCallback(queryString, headers = {}) {
    return await fetch(
      `${baseUrl}/api/agent-skills/outlook/auth-callback${queryString}`,
      {
        method: "GET",
        headers,
        redirect: "manual",
      }
    );
  }

  describe("OAuth state validation", () => {
    it("generates a cryptographic state parameter and accepts a matching callback", async () => {
      const { status, json } = await requestAuthUrl();
      expect(status).toBe(200);
      expect(json.success).toBe(true);

      const authUrl = new URL(json.url);
      const state = authUrl.searchParams.get("state");
      expect(state).toMatch(/^[a-f0-9]{64}$/);

      const callbackRes = await requestCallback(
        `?code=valid-code&state=${encodeURIComponent(state)}`
      );
      expect(callbackRes.status).toBe(302);
      expect(callbackRes.headers.get("location")).toBe(
        "/settings/agents?outlook_auth=success"
      );
      expect(exchangeSpy).toHaveBeenCalledTimes(1);
      expect(exchangeSpy).toHaveBeenCalledWith(
        "valid-code",
        `${baseUrl}/api/agent-skills/outlook/auth-callback`
      );
    });

    it("rejects callbacks with a missing state parameter", async () => {
      await requestAuthUrl();

      const callbackRes = await requestCallback("?code=valid-code");
      expect(callbackRes.status).toBe(302);
      expect(callbackRes.headers.get("location")).toContain(
        "outlook_auth=error"
      );
      expect(exchangeSpy).not.toHaveBeenCalled();
    });

    it("rejects callbacks with a mismatched state parameter without consuming the valid state", async () => {
      const { json } = await requestAuthUrl();
      const validState = new URL(json.url).searchParams.get("state");

      const badRes = await requestCallback(
        `?code=valid-code&state=${"0".repeat(64)}`
      );
      expect(badRes.status).toBe(302);
      expect(badRes.headers.get("location")).toContain("outlook_auth=error");
      expect(exchangeSpy).not.toHaveBeenCalled();

      const goodRes = await requestCallback(
        `?code=valid-code&state=${encodeURIComponent(validState)}`
      );
      expect(goodRes.status).toBe(302);
      expect(goodRes.headers.get("location")).toBe(
        "/settings/agents?outlook_auth=success"
      );
      expect(exchangeSpy).toHaveBeenCalledTimes(1);
    });

    it("rejects replayed state parameters after first use", async () => {
      const { json } = await requestAuthUrl();
      const state = new URL(json.url).searchParams.get("state");

      const firstRes = await requestCallback(
        `?code=first-code&state=${encodeURIComponent(state)}`
      );
      expect(firstRes.status).toBe(302);
      expect(firstRes.headers.get("location")).toBe(
        "/settings/agents?outlook_auth=success"
      );

      const replayRes = await requestCallback(
        `?code=second-code&state=${encodeURIComponent(state)}`
      );
      expect(replayRes.status).toBe(302);
      expect(replayRes.headers.get("location")).toContain("outlook_auth=error");
      expect(exchangeSpy).toHaveBeenCalledTimes(1);
    });

    it("rejects expired state parameters", async () => {
      const startTime = 1_700_000_000_000;
      const nowSpy = jest.spyOn(Date, "now").mockReturnValue(startTime);

      const { json } = await requestAuthUrl();
      const state = new URL(json.url).searchParams.get("state");

      nowSpy.mockReturnValue(startTime + OAUTH_STATE_TTL_MS + 1);

      const expiredRes = await requestCallback(
        `?code=valid-code&state=${encodeURIComponent(state)}`
      );
      expect(expiredRes.status).toBe(302);
      expect(expiredRes.headers.get("location")).toContain(
        "outlook_auth=error"
      );
      expect(exchangeSpy).not.toHaveBeenCalled();
    });

    it("rejects malformed or repeated state parameters safely", async () => {
      await requestAuthUrl();

      const shortRes = await requestCallback("?code=valid-code&state=short");
      expect(shortRes.status).toBe(302);
      expect(shortRes.headers.get("location")).toContain("outlook_auth=error");

      const arrayRes = await requestCallback(
        "?code=valid-code&state=first&state=second"
      );
      expect(arrayRes.status).toBe(302);
      expect(arrayRes.headers.get("location")).toContain("outlook_auth=error");
      expect(exchangeSpy).not.toHaveBeenCalled();
    });

    it("omits state in getAuthUrl when no state argument is supplied", async () => {
      mockConfigStore.value = {
        clientId: "test-client-id",
        clientSecret: "test-client-secret",
        authType: "common",
      };
      const result = await outlookLib.getAuthUrl(
        "http://localhost:3001/api/agent-skills/outlook/auth-callback"
      );
      expect(result.success).toBe(true);
      expect(new URL(result.url).searchParams.has("state")).toBe(false);
    });
  });

  describe("redirect URI construction and proxy header handling", () => {
    it("ignores untrusted X-Forwarded-Proto and X-Forwarded-Host headers when trust proxy is disabled", async () => {
      const spoofedHeaders = {
        "x-forwarded-proto": "https",
        "x-forwarded-host": "attacker.example.com",
      };

      const { status, json } = await requestAuthUrl(spoofedHeaders);
      expect(status).toBe(200);

      const authUrl = new URL(json.url);
      expect(authUrl.searchParams.get("redirect_uri")).toBe(
        `${baseUrl}/api/agent-skills/outlook/auth-callback`
      );

      const state = authUrl.searchParams.get("state");
      const callbackRes = await requestCallback(
        `?code=valid-code&state=${encodeURIComponent(state)}`,
        spoofedHeaders
      );
      expect(callbackRes.status).toBe(302);
      expect(exchangeSpy).toHaveBeenCalledWith(
        "valid-code",
        `${baseUrl}/api/agent-skills/outlook/auth-callback`
      );
    });

    it("respects X-Forwarded-Proto and X-Forwarded-Host when Express trust proxy is enabled", async () => {
      const trusted = await startTestServer({ trustProxy: true });
      try {
        const proxyHeaders = {
          "x-forwarded-proto": "https, http",
          "x-forwarded-host": "app.example.com:8443, internal.proxy",
        };

        const res = await fetch(
          `${trusted.baseUrl}/api/admin/agent-skills/outlook/auth-url`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", ...proxyHeaders },
            body: JSON.stringify({
              clientId: "test-client-id",
              clientSecret: "test-client-secret",
              authType: "common",
            }),
          }
        );
        const json = await res.json();
        expect(res.status).toBe(200);

        const authUrl = new URL(json.url);
        expect(authUrl.searchParams.get("redirect_uri")).toBe(
          "https://app.example.com:8443/api/agent-skills/outlook/auth-callback"
        );
      } finally {
        await closeServer(trusted.server);
      }
    });
  });
});
