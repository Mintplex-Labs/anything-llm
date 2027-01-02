/* eslint-env jest */
const {
  messageToSpeech,
} = require("../../../utils/TextToSpeech/messageToSpeech");

describe("messageToSpeech", () => {
  test.each([
    ["<think>plan the reply</think>Final answer.", "Final answer."],
    ["<thinking>plan</thinking>Final answer.", "Final answer."],
    ["Answer.<think>cut off mid thought", "Answer."],
    ["<think>only thoughts</think>", ""],
    ["**Bold** and _italic_ and `code`", "Bold and italic and code"],
    ["***Both*** and ___both___ and __bold__", "Both and both and bold"],
    [
      "Set `config_file_name` in my_app_settings",
      "Set config_file_name in my_app_settings",
    ],
    [
      "MAX_TOKENS_LIMIT and snake_case_name",
      "MAX_TOKENS_LIMIT and snake_case_name",
    ],
    ["(_italic_) and __init__", "(italic) and init"],
    [
      "**max_tokens** and *my_var* and ***_both_***",
      "max_tokens and my_var and both",
    ],
    ["The volume is 5 * 4 * 3.", "The volume is 5 * 4 * 3."],
    ["Use *.js and *.ts files", "Use *.js and *.ts files"],
    ["a ** b ** c", "a ** b ** c"],
    ["2 * 3 = 6 and *this* is italic", "2 * 3 = 6 and this is italic"],
    ["**Total:** 4 * 5 = **20**", "Total: 4 * 5 = 20"],
    ["**bold with * inside**", "bold with * inside"],
    ["*trailing space *", "*trailing space *"],
    ["Before\n```js\nconst x = 1;\n```\nAfter", "Before After"],
    ["# Title\n- one\n- two", "Title one two"],
    ["- [ ] Buy milk\n- [x] Ship it", "Buy milk Ship it"],
    ["* [X] Done\n+ [ ] Todo", "Done Todo"],
    ["1. [ ] First\n2. [x] Second", "First Second"],
    ["  - [ ] Indented task", "Indented task"],
    ["- [note] keep brackets", "[note] keep brackets"],
    ["Keep [ ] inline brackets", "Keep [ ] inline brackets"],
    ["- [] not a checkbox", "[] not a checkbox"],
    ["See [the docs](https://example.com) 🎉", "See the docs"],
    [
      "See [Python](https://en.wikipedia.org/wiki/Python_(programming_language)) now.",
      "See Python now.",
    ],
    ["Before ![x](https://e.com/a_(b).png) after.", "Before after."],
    [
      'Read [the docs](https://example.com/a_(b) "Documentation") now.',
      "Read the docs now.",
    ],
    [
      "[Python](https://en.wikipedia.org/wiki/Python_(programming_language)) and [JavaScript](https://example.com/js)",
      "Python and JavaScript",
    ],
    ["See [the docs](https://example.com) now.", "See the docs now."],
    [
      "Keep [broken](https://example.com/a_(b) unchanged.",
      "Keep broken unchanged.",
    ],
    ["[label](url\nThis is (important) stuff) end", "label stuff) end"],
    ["[label](url\rThis is (important) stuff) end", "label stuff) end"],
    ["[label](url\u2028This is (important) stuff) end", "label stuff) end"],
    ["See [a](https://e.com/a b) now.", "See a now."],
    ["See [a](https://e.com 'T') now.", "See a now."],
    [
      "Use it when x < 5 and y > 3, otherwise skip.",
      "Use it when x < 5 and y > 3, otherwise skip.",
    ],
    [
      "Temperatures <0 are invalid; values >100 too.",
      "Temperatures <0 are invalid; values >100 too.",
    ],
    [
      'A <b>bold</b> word<br/>and a <span class="x">span</span>',
      "A bold word and a span",
    ],
    ["Done.<!-- internal note -->", "Done."],
    [undefined, ""],
  ])("%j", (input, expected) => {
    expect(messageToSpeech(input)).toBe(expected);
  });
});
