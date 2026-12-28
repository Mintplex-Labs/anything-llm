/* eslint-env jest */
const { marked } = require("marked");
const { JSDOM } = require("jsdom");
const docx = require("docx");
const {
  htmlToDocxElements,
} = require("../../../../../../../utils/agents/aibitat/plugins/create-files/docx/utils.js");

const libs = { marked, JSDOM, docx };

async function convert(markdown) {
  const html = marked.parse(markdown);
  return htmlToDocxElements(html, libs, () => {}, null);
}

describe("create-docx-file ordered list numbering", () => {
  test("keeps an ordered list starting at 0 at 0", async () => {
    const { numbering } = await convert("0. Bootstrap\n1. Train\n");
    expect(numbering.config).toHaveLength(1);
    expect(numbering.config[0].levels[0].start).toBe(0);
  });

  test("continues a 0-based list after an interrupting paragraph", async () => {
    const { numbering } = await convert(
      "0. Bootstrap\n1. Train\n\nRun the script.\n\n2. Evaluate\n"
    );
    // marked emits <ol start="0"> then <ol start="2">; the second list must
    // reuse the first list's numbering definition so 2 follows 0, 1.
    expect(numbering.config).toHaveLength(1);
    expect(numbering.config[0].levels[0].start).toBe(0);
  });

  test("keeps a non-zero explicit start", async () => {
    const { numbering } = await convert("3. Third\n4. Fourth\n");
    expect(numbering.config).toHaveLength(1);
    expect(numbering.config[0].levels[0].start).toBe(3);
  });

  test("defaults to 1 when the start attribute is missing or invalid", async () => {
    for (const html of [
      "<ol><li>One</li></ol>",
      '<ol start="not-a-number"><li>One</li></ol>',
      '<ol start=""><li>One</li></ol>',
    ]) {
      const { numbering } = await htmlToDocxElements(
        html,
        libs,
        () => {},
        null
      );
      expect(numbering.config[0].levels[0].start).toBe(1);
    }
  });
});
