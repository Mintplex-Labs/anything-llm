/* eslint-env jest, node */

const { stripThinkingFromText } = require("../../../utils/helpers");

describe("stripThinkingFromText", () => {
  describe("complete blocks", () => {
    it.each(["thought", "thinking", "think", "thought_chain"])(
      "strips a <%s> block",
      (tag) => {
        expect(stripThinkingFromText(`<${tag}>reasoning</${tag}>Answer`)).toBe(
          "Answer"
        );
      }
    );

    it.each([
      ["upper case tags", "<THINK>reasoning</THINK>Answer", "Answer"],
      ["mixed case tags", "<Think>reasoning</tHINK>Answer", "Answer"],
      [
        "attributes on the opening tag",
        '<think lang="en" data-id="1">reasoning</think>Answer',
        "Answer",
      ],
      [
        "whitespace inside the tags",
        "<think >reasoning</think >Answer",
        "Answer",
      ],
      ["an empty block", "<think></think>Answer", "Answer"],
      [
        "reasoning over several lines",
        "<think>\nstep 1\n\nstep 2\r\n</think>\n\nAnswer",
        "Answer",
      ],
      [
        "several blocks",
        "<think>a</think>One <thinking>b</thinking>Two",
        "One Two",
      ],
      [
        "a block in the middle of the answer",
        "Before <think>a</think>after",
        "Before after",
      ],
      [
        "markup and regex characters in the reasoning",
        "<think>if (a < b && b > c) $& $1 <div>\\d+</div></think>Answer",
        "Answer",
      ],
      [
        "unicode",
        "<think>考えています 🤔</think>答えは 42 です 🎉",
        "答えは 42 です 🎉",
      ],
      ["reasoning with no answer", "<think>reasoning</think>", ""],
    ])("handles %s", (_name, text, expected) => {
      expect(stripThinkingFromText(text)).toBe(expected);
    });
  });

  describe("a reply cut off while thinking", () => {
    it.each([
      ["only an opening tag", "<think>", ""],
      ["reasoning that never closes", "<think>still reasoning", ""],
      ["several lines of it", "<think>\nstep 1\n\nstep 2", ""],
      ["leading whitespace", "\n  <think>still reasoning", ""],
      ["another keyword", "<thought_chain>still reasoning", ""],
      ["attributes", '<thinking lang="en">still reasoning', ""],
      ["upper case", "<THINK>still reasoning", ""],
      ["a half written closing tag", "<think>still reasoning</thi", ""],
      [
        "a second block after a complete one",
        "<think>a</think>\n<think>still reasoning",
        "",
      ],
    ])("strips %s", (_name, text, expected) => {
      expect(stripThinkingFromText(text)).toBe(expected);
    });
  });

  describe("text about thinking tags", () => {
    it("keeps the answer when the reasoning mentions an opening tag", () => {
      expect(
        stripThinkingFromText(
          "<think>They ask what the <think> tag does</think>It marks reasoning."
        )
      ).toBe("It marks reasoning.");
    });

    it.each([
      "Wrap the reasoning in a `<think>` tag first.",
      "Models emit <think> before they reply.",
      "Close it with </think> at the end.",
    ])("keeps an answer that mentions a tag: %s", (answer) => {
      expect(stripThinkingFromText(answer)).toBe(answer);
      expect(stripThinkingFromText(`<think>reasoning</think>${answer}`)).toBe(
        answer
      );
    });
  });

  describe("text without thinking", () => {
    it.each([
      "Just an answer",
      "I think, therefore I am",
      "<thinkpad>is a laptop",
      "<thoughtful>reply",
      "<thoughtful>reply</thoughtful>",
      "<thinkpad>laptop</thinkpad>",
      "<div>markup</div>",
      "a < think and b > c",
      "<think",
      "0",
    ])("leaves %j as it is", (text) => {
      expect(stripThinkingFromText(text)).toBe(text);
    });

    it("trims the result", () => {
      expect(stripThinkingFromText("  \n Answer \t\n")).toBe("Answer");
    });

    it.each([[""], ["  \n "], [undefined]])("returns '' for %j", (text) => {
      expect(stripThinkingFromText(text)).toBe("");
    });
  });

  it("gives the same result when it is called again", () => {
    const text = "<think>a</think>Answer";
    expect([1, 2, 3].map(() => stripThinkingFromText(text))).toEqual([
      "Answer",
      "Answer",
      "Answer",
    ]);
  });
});
