/* eslint-env jest */
// Loading these modules happens at boot; building a tokenizer costs ~33MB of
// heap, so it must wait until a token count is actually needed.
describe("tokenizers are built on first use", () => {
  function loadWithSpy(modulePath) {
    let mod, getEncoding;
    jest.isolateModules(() => {
      const jsTiktoken = require("js-tiktoken");
      getEncoding = jest.spyOn(jsTiktoken, "getEncoding");
      mod = require(modulePath);
    });
    return { mod, getEncoding };
  }

  afterEach(() => jest.restoreAllMocks());

  it("LLMPerformanceMonitor builds its tokenizer on the first count", () => {
    const { mod, getEncoding } = loadWithSpy(
      "../../../utils/helpers/chat/LLMPerformanceMonitor"
    );
    expect(getEncoding).not.toHaveBeenCalled();

    const { LLMPerformanceMonitor } = mod;
    const messages = [{ role: "user", content: "hello world" }];
    expect(LLMPerformanceMonitor.countTokens(messages)).toBeGreaterThan(0);
    LLMPerformanceMonitor.countTokens(messages);
    expect(getEncoding).toHaveBeenCalledTimes(1);
  });

  it("the web-browsing plugin does not build a tokenizer when loaded", () => {
    const { getEncoding } = loadWithSpy(
      "../../../utils/agents/aibitat/plugins/web-browsing"
    );
    expect(getEncoding).not.toHaveBeenCalled();
  });
});
