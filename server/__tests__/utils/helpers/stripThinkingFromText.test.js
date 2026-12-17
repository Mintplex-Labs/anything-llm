/* eslint-env jest, node */

process.env.STORAGE_DIR = process.env.STORAGE_DIR || "/tmp";

const {
  stripThinkingFromText,
} = require("../../../utils/helpers/index.js");
const {
  stripThinkingFromText: stripThinkingFromTextJobs,
} = require("../../../jobs/helpers/index.js");

describe.each([
  ["utils/helpers", stripThinkingFromText],
  ["jobs/helpers", stripThinkingFromTextJobs],
])("stripThinkingFromText (%s)", (_name, strip) => {
  it("strips a simple think block", () => {
    expect(strip("<think>reasoning</think>Answer")).toBe("Answer");
  });

  it("strips nested think blocks completely", () => {
    expect(
      strip("<think>outer <think>inner</think> still reasoning</think>Answer")
    ).toBe("Answer");
  });

  it("strips an unclosed think block through the end", () => {
    expect(strip("<think>reasoning that never closes")).toBe("");
    expect(strip("Answer <think>reasoning that never closes")).toBe("Answer");
  });

  it("drops stray closing tags", () => {
    expect(strip("still reasoning</think>Answer")).toBe("still reasoningAnswer");
  });

  it("handles the other thought keywords and attributes", () => {
    expect(strip('<thinking lang="en">reasoning</thinking>Answer')).toBe(
      "Answer"
    );
    expect(strip("<thought_chain>reasoning</thought_chain>Answer")).toBe(
      "Answer"
    );
  });

  it("leaves plain text alone", () => {
    expect(strip("just an answer")).toBe("just an answer");
    expect(strip("")).toBe("");
  });
});
