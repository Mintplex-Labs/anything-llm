import assert from "node:assert/strict";
import { test } from "node:test";
import { combineLikeSources } from "./citationGroups.js";

const eu = "link://https://example.com/eu/returns";
const us = "link://https://example.com/us/returns";
const source = (id, chunkSource, other = {}) => ({
  id,
  title: "Support policy",
  text: id,
  chunkSource,
  ...other,
});

test("groups chunks from one URL without merging different pages with the same title", () => {
  const groups = combineLikeSources([
    source("a-1", eu, { score: 0.8 }),
    source("b-1", us),
    source("a-2", eu),
  ]);
  assert.deepEqual(
    groups.map((group) => group.references),
    [2, 1]
  );
  assert.deepEqual(
    groups[0].chunks.map((chunk) => chunk.id),
    ["a-1", "a-2"]
  );
  assert.equal(groups[0].chunks[0].score, 0.8);
  assert.equal(groups[1].chunks[0].chunkSource, us);
  assert.equal(new Set(groups.map((group) => group.key)).size, 2);
});

test("uses document URLs when available and preserves legacy title grouping", () => {
  const groups = combineLikeSources([
    source("a-1", "", { url: "file:///eu/policy.txt" }),
    source("b-1", "", { url: "file:///us/policy.txt" }),
    source("legacy-1", ""),
    source("legacy-2", undefined),
  ]);
  assert.deepEqual(
    groups.map((group) => group.references),
    [1, 1, 2]
  );
});
