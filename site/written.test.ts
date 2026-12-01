// What is in `written/` is checked as it stands on disk: a page that shows
// part of a file must name a file that is there and a part that is in it.
// VitePress does not stop the build for either.

import assert from "node:assert/strict";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { held } from "./folder.ts";

const files = held(fileURLToPath(new URL("./written", import.meta.url)));
const pages = [...files].filter(([file]) => file.endsWith(".md"));

test("there is at least one page written for the site", () => {
  assert.notEqual(pages.length, 0);
});

for (const [page, text] of pages)
  test(`${page} shows only parts of files that are there`, () => {
    const shown = [...text.matchAll(/^<<< (\S+?)#([\w-]+)$/gm)];
    for (const [line, path, region] of shown) {
      const file = posix.join(posix.dirname(page), path!);
      const source = files.get(file);
      assert.ok(source !== undefined, `${line}: there is no ${file}`);
      assert.match(source, new RegExp(`^// #region ${region}$`, "m"), `${line}: ${file} has no part by that name`);
      assert.match(source, new RegExp(`^// #endregion ${region}$`, "m"), `${line}: the part is not closed`);
    }
    // A line that begins with `<<<` and is not of that form shows a whole file, or nothing.
    assert.equal(shown.length, text.split("\n").filter((line) => line.startsWith("<<<")).length);
  });
