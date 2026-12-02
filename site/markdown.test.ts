import assert from "node:assert/strict";
import { test } from "node:test";
import { cut, headings, raise, relink, slug } from "./markdown.ts";

const document = [
  "# Title",
  "",
  "Before.",
  "",
  "## First",
  "",
  "```sh",
  "## not a heading",
  "echo [not](a-link)",
  "```",
  "",
  "### Tried",
  "",
  "## Second",
  "",
  "### Tried",
].join("\n");

test("a heading gets the name GitHub gives it", () => {
  assert.equal(slug("The loop"), "the-loop");
  assert.equal(slug("Another vendor's API that works like Anthropic's"), "another-vendors-api-that-works-like-anthropics");
  assert.equal(slug("Claude on Bedrock, Vertex AI or Foundry"), "claude-on-bedrock-vertex-ai-or-foundry");
  assert.equal(slug("@ai-patterns/conversation"), "ai-patternsconversation");
});

test("headings are read in order, and not from a code block", () => {
  assert.deepEqual(
    headings(document).map(({ level, text }) => [level, text]),
    [[1, "Title"], [2, "First"], [3, "Tried"], [2, "Second"], [3, "Tried"]],
  );
});

test("a second heading with the same words is numbered, as GitHub numbers it", () => {
  assert.deepEqual(
    headings(document).map((heading) => heading.anchor),
    ["title", "first", "tried", "second", "tried-1"],
  );
});

test("a document is cut before each heading of a level, and the pieces make it again", () => {
  const pieces = cut(document, 2);
  assert.deepEqual(pieces.map((piece) => piece.split("\n")[0]), ["# Title", "## First", "## Second"]);
  assert.equal(pieces.join("\n"), document);
});

test("a document that opens on a section has an empty first piece", () => {
  assert.deepEqual(cut("## Only\n\nText.", 2), ["", "## Only\n\nText."]);
});

test("raising lifts each heading a level, and leaves code and a top heading alone", () => {
  assert.equal(raise("# Top\n## A\n```\n## code\n```\n### B"), "# Top\n# A\n```\n## code\n```\n## B");
});

test("a link's target is rewritten, but not in code", () => {
  const text = "See [one](a.md) and [two](b.md#c), not `[three](d.md)`.\n```\n[four](e.md)\n```";
  assert.equal(
    relink(text, (target) => `/${target}`),
    "See [one](/a.md) and [two](/b.md#c), not `[three](d.md)`.\n```\n[four](e.md)\n```",
  );
});
