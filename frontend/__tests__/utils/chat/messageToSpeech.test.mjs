import assert from "node:assert/strict";
import test from "node:test";
import messageToSpeech from "../../../src/utils/chat/messageToSpeech.js";

for (const tag of ["think", "thinking", "thought", "thought_chain"]) {
  test(`drops complete and interrupted ${tag} blocks before speaking`, () => {
    const opening = `<${tag.toUpperCase()} lang="en">`;
    const block = `${opening}draft\ntext</${tag} >`;
    assert.equal(
      messageToSpeech(`${block}**Hello**${block}world`),
      "Hello world"
    );
    assert.equal(messageToSpeech(`Answer.${opening}unfinished`), "Answer.");
  });
}

test("keeps the contents of similarly named markup", () => {
  assert.equal(messageToSpeech("<thoughtful>kept</thoughtful>"), "kept");
});
