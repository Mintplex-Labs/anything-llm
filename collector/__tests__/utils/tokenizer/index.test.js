/* eslint-env jest */
describe("collector tokenizer", () => {
  // Fresh module registry per test; the tokenizer requires js-tiktoken lazily,
  // so the spy must sit on the same registry it will load from.
  function load() {
    jest.resetModules();
    const jsTiktoken = require("js-tiktoken");
    const getEncoding = jest.spyOn(jsTiktoken, "getEncoding");
    const { tokenizeString } = require("../../../utils/tokenizer");
    return { tokenizeString, getEncoding };
  }

  beforeEach(() => jest.spyOn(console, "log").mockImplementation(() => {}));
  afterEach(() => jest.restoreAllMocks());

  it("does not build the encoder when the module is loaded", () => {
    const { getEncoding } = load();
    expect(getEncoding).not.toHaveBeenCalled();
  });

  it("estimates long inputs without building the encoder", () => {
    const { tokenizeString, getEncoding } = load();
    const long = "word ".repeat(4000); // ~40KB, over MAX_KB_ESTIMATE
    expect(tokenizeString(long)).toBe(Math.ceil(long.length / 4));
    expect(getEncoding).not.toHaveBeenCalled();
  });

  it("builds the encoder once, on the first short input", () => {
    const { tokenizeString, getEncoding } = load();
    expect(tokenizeString("hello world")).toBe(2);
    expect(tokenizeString("hello again")).toBe(2);
    expect(getEncoding).toHaveBeenCalledTimes(1);
    expect(getEncoding).toHaveBeenCalledWith("cl100k_base");
  });
});
