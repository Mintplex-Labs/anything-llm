const fs = require("fs");
const os = require("os");
const path = require("path");
const {
  formatMessagesForTools,
  tooledStream,
  tooledComplete,
  temperatureParam,
  serviceTierParam,
} = require("../../../../../../utils/agents/aibitat/providers/helpers/tooled.js");
const {
  rechart,
} = require("../../../../../../utils/agents/aibitat/plugins/rechart.js");

describe("formatMessagesForTools attachment content (native tool path)", () => {
  it("sends audio attachments as input_audio and keeps images as image_url", () => {
    const [formatted] = formatMessagesForTools([
      {
        role: "user",
        content: "transcribe this",
        attachments: [
          {
            name: "clip.mp3",
            mime: "audio/mpeg",
            contentString: "data:audio/mpeg;base64,BBBB",
          },
          {
            name: "image.png",
            mime: "image/png",
            contentString: "data:image/png;base64,AAAA",
          },
        ],
      },
    ]);

    expect(formatted.content[1]).toEqual({
      type: "input_audio",
      input_audio: { data: "BBBB", format: "mp3" },
    });
    expect(formatted.content[2]).toEqual({
      type: "image_url",
      image_url: { url: "data:image/png;base64,AAAA" },
    });
  });

  it("detects audio from the data URI when mime is absent", () => {
    const [formatted] = formatMessagesForTools([
      {
        role: "user",
        content: "hi",
        attachments: [{ contentString: "data:audio/wav;base64,DDDD" }],
      },
    ]);

    expect(formatted.content[1]).toEqual({
      type: "input_audio",
      input_audio: { data: "DDDD", format: "wav" },
    });
  });
});

describe("max_tokens forwarding from the tooled maxTokens option", () => {
  const messages = [{ role: "user", content: "hi" }];

  function fakeClient({ stream = false } = {}) {
    const create = jest.fn(async () => {
      if (!stream) {
        return {
          choices: [{ message: { role: "assistant", content: "ok" } }],
          usage: null,
        };
      }
      return (async function* () {
        yield { choices: [{ delta: { content: "ok" } }] };
      })();
    });
    return { client: { chat: { completions: { create } } }, create };
  }

  it.each([
    ["a positive integer", 1024, 1024],
    ["a small budget", 7, 7],
  ])("tooledComplete forwards %s", async (_label, maxTokens, expected) => {
    const { client, create } = fakeClient();
    await tooledComplete(client, "m", messages, [], () => 0, {
      provider: {},
      maxTokens,
    });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].max_tokens).toBe(expected);
  });

  it.each([
    ["a positive integer", 1024, 1024],
    ["a small budget", 7, 7],
  ])("tooledStream forwards %s", async (_label, maxTokens, expected) => {
    const { client, create } = fakeClient({ stream: true });
    await tooledStream(client, "m", messages, [], null, {
      provider: {},
      maxTokens,
    });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].max_tokens).toBe(expected);
    expect(create.mock.calls[0][0].stream).toBe(true);
  });

  it.each([
    ["no option", undefined],
    ["null", null],
    ["a numeric string", "1024"],
    ["zero", 0],
    ["a negative number", -5],
    ["NaN", NaN],
    ["Infinity", Infinity],
    ["a boolean", true],
  ])("omits max_tokens entirely for %s", async (_label, maxTokens) => {
    const complete = fakeClient();
    await tooledComplete(complete.client, "m", messages, [], () => 0, {
      provider: {},
      maxTokens,
    });
    expect(complete.create.mock.calls[0][0]).not.toHaveProperty("max_tokens");

    const streamed = fakeClient({ stream: true });
    await tooledStream(streamed.client, "m", messages, [], null, {
      provider: {},
      maxTokens,
    });
    expect(streamed.create.mock.calls[0][0]).not.toHaveProperty("max_tokens");
  });

  it("ignores provider.maxTokens when the option is not passed", async () => {
    const complete = fakeClient();
    await tooledComplete(complete.client, "m", messages, [], () => 0, {
      provider: { maxTokens: 1024 },
    });
    expect(complete.create.mock.calls[0][0]).not.toHaveProperty("max_tokens");

    const streamed = fakeClient({ stream: true });
    await tooledStream(streamed.client, "m", messages, [], null, {
      provider: { maxTokens: 1024 },
    });
    expect(streamed.create.mock.calls[0][0]).not.toHaveProperty("max_tokens");
  });

  it("keeps tools in the request alongside max_tokens", async () => {
    const { client, create } = fakeClient();
    const functions = [
      {
        name: "lookup",
        description: "Look something up",
        parameters: { type: "object", properties: {} },
      },
    ];
    await tooledComplete(client, "m", messages, functions, () => 0, {
      provider: {},
      maxTokens: 512,
    });
    const body = create.mock.calls[0][0];
    expect(body.max_tokens).toBe(512);
    expect(body.tools).toHaveLength(1);
    expect(body.tools[0].function.name).toBe("lookup");
  });
});

describe("temperatureParam", () => {
  it("omits the field when temperature is unset or not a finite number", () => {
    expect(temperatureParam(undefined)).toEqual({});
    expect(temperatureParam(null)).toEqual({});
    expect(temperatureParam("0.5")).toEqual({});
    expect(temperatureParam(NaN)).toEqual({});
  });

  it("sends the field for finite numbers, including 0", () => {
    expect(temperatureParam(0)).toEqual({ temperature: 0 });
    expect(temperatureParam(0.7)).toEqual({ temperature: 0.7 });
  });
});

describe("temperature forwarding from the provider", () => {
  const messages = [{ role: "user", content: "hi" }];

  function fakeClient({ stream = false } = {}) {
    const create = jest.fn(async () => {
      if (!stream) {
        return {
          choices: [{ message: { role: "assistant", content: "ok" } }],
          usage: null,
        };
      }
      return (async function* () {
        yield { choices: [{ delta: { content: "ok" } }] };
      })();
    });
    return { client: { chat: { completions: { create } } }, create };
  }

  it.each([0, 0.3])(
    "sends temperature %p on complete and stream",
    async (temperature) => {
      const complete = fakeClient();
      await tooledComplete(complete.client, "m", messages, [], () => 0, {
        provider: { temperature },
      });
      expect(complete.create.mock.calls[0][0].temperature).toBe(temperature);

      const streamed = fakeClient({ stream: true });
      await tooledStream(streamed.client, "m", messages, [], null, {
        provider: { temperature },
      });
      expect(streamed.create.mock.calls[0][0].temperature).toBe(temperature);
    }
  );

  it("omits temperature entirely when the provider has none", async () => {
    const complete = fakeClient();
    await tooledComplete(complete.client, "m", messages, [], () => 0, {
      provider: {},
    });
    expect(complete.create.mock.calls[0][0]).not.toHaveProperty("temperature");

    const streamed = fakeClient({ stream: true });
    await tooledStream(streamed.client, "m", messages, [], null, {
      provider: { temperature: undefined },
    });
    expect(streamed.create.mock.calls[0][0]).not.toHaveProperty("temperature");
  });
});

describe("serviceTierParam", () => {
  it("passes a tier straight through", () => {
    expect(serviceTierParam("flex")).toEqual({ service_tier: "flex" });
  });

  it.each([
    ["unset", undefined],
    ["empty", ""],
    ["non-string", 3],
  ])("returns an empty object when %s", (_label, value) => {
    expect(serviceTierParam(value)).toEqual({});
  });
});

describe("service_tier forwarding from the tooled serviceTier option", () => {
  const messages = [{ role: "user", content: "hi" }];

  function fakeClient({ stream = false } = {}) {
    const create = jest.fn(async () => {
      if (!stream) {
        return {
          choices: [{ message: { role: "assistant", content: "ok" } }],
          usage: null,
        };
      }
      return (async function* () {
        yield { choices: [{ delta: { content: "ok" } }] };
      })();
    });
    return { client: { chat: { completions: { create } } }, create };
  }

  it.each(["flex", "priority"])(
    "forwards %s on complete and stream",
    async (serviceTier) => {
      const complete = fakeClient();
      await tooledComplete(complete.client, "m", messages, [], () => 0, {
        provider: {},
        serviceTier,
      });
      expect(complete.create.mock.calls[0][0].service_tier).toBe(serviceTier);

      const streamed = fakeClient({ stream: true });
      await tooledStream(streamed.client, "m", messages, [], null, {
        provider: {},
        serviceTier,
      });
      expect(streamed.create.mock.calls[0][0].service_tier).toBe(serviceTier);
    }
  );

  it("omits service_tier entirely when the option is not passed", async () => {
    const complete = fakeClient();
    await tooledComplete(complete.client, "m", messages, [], () => 0, {
      provider: {},
    });
    expect(complete.create.mock.calls[0][0]).not.toHaveProperty("service_tier");

    const streamed = fakeClient({ stream: true });
    await tooledStream(streamed.client, "m", messages, [], null, {
      provider: {},
    });
    expect(streamed.create.mock.calls[0][0]).not.toHaveProperty("service_tier");
  });
});

describe("required parameters of bundled plugins", () => {
  it("tooledComplete sends create-chart's required list in the tool schema", async () => {
    const functions = [];
    rechart.plugin.call(rechart).setup({
      function: (definition) => functions.push(definition),
    });

    const create = jest.fn(async () => ({
      choices: [{ message: { role: "assistant", content: "ok" } }],
      usage: null,
    }));
    await tooledComplete(
      { chat: { completions: { create } } },
      "m",
      [{ role: "user", content: "chart this" }],
      functions,
      () => 0,
      { provider: {} }
    );

    const [tool] = create.mock.calls[0][0].tools;
    expect(tool.function.name).toBe("create-chart");
    expect(tool.function.parameters.required).toEqual([
      "type",
      "title",
      "dataset",
    ]);
  });
});

describe("tooledComplete tool call arguments", () => {
  function fakeClient(args) {
    const create = jest.fn(async () => ({
      choices: [
        {
          message: {
            role: "assistant",
            content: null,
            tool_calls: [
              {
                id: "call_1",
                type: "function",
                function: { name: "get-time", arguments: args },
              },
            ],
          },
        },
      ],
      usage: null,
    }));
    return { chat: { completions: { create } } };
  }

  it.each([
    ["empty", ""],
    ["whitespace", " \n"],
    ["null", null],
    ["missing", undefined],
  ])("treats %s arguments of a zero-arg tool as {}", async (_label, args) => {
    const result = await tooledComplete(
      fakeClient(args),
      "m",
      [{ role: "user", content: "what time is it" }],
      [],
      () => 0,
      { provider: {} }
    );
    expect(result.retryWithError).toBeUndefined();
    expect(result.functionCall).toEqual({
      id: "call_1",
      name: "get-time",
      arguments: {},
    });
  });

  it("parses JSON arguments", async () => {
    const result = await tooledComplete(
      fakeClient('{"tz":"UTC"}'),
      "m",
      [{ role: "user", content: "what time is it" }],
      [],
      () => 0,
      { provider: {} }
    );
    expect(result.functionCall.arguments).toEqual({ tz: "UTC" });
  });

  it("still asks the model to retry on unparseable arguments", async () => {
    const result = await tooledComplete(
      fakeClient("not json"),
      "m",
      [{ role: "user", content: "what time is it" }],
      [],
      () => 0,
      { provider: {} }
    );
    expect(result.functionCall).toBeUndefined();
    expect(result.retryWithError.content).toBe(
      "Failed to parse tool call arguments as JSON. Raw arguments: not json"
    );
  });
});

describe("tooledStream truncated filesystem writes", () => {
  const ORIGINAL = [
    'RATES = {"basic": 10, "pro": 30}',
    "",
    "",
    "def invoice(plan, months):",
    "    return RATES[plan] * months",
    "",
    "",
    "def refund(plan, unused_months):",
    "    return -RATES[plan] * unused_months",
    "",
  ].join("\n");
  const UPDATED = ORIGINAL.replace(
    '"basic": 10, "pro": 30',
    '"basic": 12, "pro": 36'
  );

  let storageDir;
  let target;
  let writeTextFile;
  let priorStorageDir;
  let priorNodeEnv;

  beforeAll(() => {
    priorStorageDir = process.env.STORAGE_DIR;
    priorNodeEnv = process.env.NODE_ENV;
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "allm-trunc-"));
    process.env.STORAGE_DIR = storageDir;
    process.env.NODE_ENV = "development";
    const root = path.join(storageDir, "anythingllm-fs");
    fs.mkdirSync(root, { recursive: true });
    target = path.join(root, "billing.py");

    const {
      FilesystemWriteTextFile,
    } = require("../../../../../../utils/agents/aibitat/plugins/filesystem/write-text-file.js");
    const registered = [];
    const aibitat = {
      function(definition) {
        registered.push(definition);
      },
      handlerProps: { log() {} },
      introspect() {},
    };
    FilesystemWriteTextFile.plugin().setup(aibitat);
    writeTextFile = registered[0];
    writeTextFile.caller = "agent";
  });

  afterAll(() => {
    fs.rmSync(storageDir, { recursive: true, force: true });
    if (priorStorageDir === undefined) delete process.env.STORAGE_DIR;
    else process.env.STORAGE_DIR = priorStorageDir;
    if (priorNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = priorNodeEnv;
  });

  function argumentChunks(args, finishReason) {
    const chunks = [
      {
        choices: [
          {
            index: 0,
            delta: {
              role: "assistant",
              tool_calls: [
                {
                  index: 0,
                  id: "call_1",
                  type: "function",
                  function: {
                    name: "filesystem-write-text-file",
                    arguments: "",
                  },
                },
              ],
            },
            finish_reason: null,
          },
        ],
      },
    ];
    for (let i = 0; i < args.length; i += 40) {
      chunks.push({
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [
                {
                  index: 0,
                  function: { arguments: args.slice(i, i + 40) },
                },
              ],
            },
            finish_reason: null,
          },
        ],
      });
    }
    if (finishReason) {
      chunks.push({
        choices: [{ index: 0, delta: {}, finish_reason: finishReason }],
      });
    }
    return chunks;
  }

  function streamClient(chunks) {
    return {
      chat: {
        completions: {
          create: jest.fn(async () =>
            (async function* () {
              for (const chunk of chunks) yield chunk;
            })()
          ),
        },
      },
    };
  }

  async function streamedWrite(args, finishReason) {
    fs.writeFileSync(target, ORIGINAL);
    const result = await tooledStream(
      streamClient(argumentChunks(args, finishReason)),
      "m",
      [{ role: "user", content: "Raise the prices in billing.py by 20%." }],
      [],
      null,
      { provider: {} }
    );
    if (result.functionCall) {
      await writeTextFile.handler(result.functionCall.arguments);
    }
    return { result, file: fs.readFileSync(target, "utf8") };
  }

  it.each([
    ["empty", ""],
    ["whitespace", " \n"],
  ])(
    "treats %s streamed arguments as a zero-arg tool",
    async (_label, args) => {
      const result = await tooledStream(
        streamClient(argumentChunks(args, "tool_calls")),
        "m",
        [{ role: "user", content: "list them" }],
        [],
        null,
        { provider: {} }
      );

      expect(result.functionCall).toEqual({
        id: "call_1",
        name: "filesystem-write-text-file",
        arguments: {},
      });
    }
  );

  it("writes the file when the streamed arguments are complete JSON", async () => {
    const full = JSON.stringify({ path: target, content: UPDATED });
    const { result, file } = await streamedWrite(full, "tool_calls");

    expect(result.functionCall.arguments).toEqual({
      path: target,
      content: UPDATED,
    });
    expect(file).toBe(UPDATED);
    expect(file).toContain("def refund");
  });

  it("leaves the file alone when a length finish cuts the arguments mid-string", async () => {
    const full = JSON.stringify({ path: target, content: UPDATED });
    const cut = full.slice(0, full.indexOf("def refund") + 8);
    const { result, file } = await streamedWrite(cut, "length");

    expect(file).toBe(ORIGINAL);
    expect(file).toContain("def refund");
    expect(result.functionCall).toBeNull();
    expect(result.textResponse).toMatch(/not run/i);
  });

  it("leaves the file alone when the stream ends mid-string with no finish_reason", async () => {
    const full = JSON.stringify({ path: target, content: UPDATED });
    const cut = full.slice(0, full.indexOf("def refund") + 8);
    const { result, file } = await streamedWrite(cut, null);

    expect(file).toBe(ORIGINAL);
    expect(file).toContain("def refund");
    expect(result.functionCall).toBeNull();
    expect(result.textResponse).toMatch(/not run/i);
  });

  it("leaves the file alone when the cut lands on a } inside the content string", async () => {
    const full = JSON.stringify({ path: target, content: UPDATED });
    const brace = full.indexOf("}", full.indexOf("content"));
    const cut = full.slice(0, brace + 1);
    const { file } = await streamedWrite(cut, "length");

    expect(file).toBe(ORIGINAL);
    expect(file).toContain("def refund");
  });

  it("still writes when a length finish follows a complete JSON object", async () => {
    const full = JSON.stringify({ path: target, content: UPDATED });
    const { result, file } = await streamedWrite(full, "length");

    expect(result.functionCall.arguments.content).toBe(UPDATED);
    expect(file).toBe(UPDATED);
  });
});
