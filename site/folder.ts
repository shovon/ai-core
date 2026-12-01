// A folder on disk as a set of text files: read whole, or made to hold a given set and nothing else.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const read = (file: string): string | undefined => {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return undefined;
  }
};

/**
 * Make `folder` hold exactly `files`, a map from a path inside it to the text
 * of the file there. A file that already says the same is not written again,
 * so that whatever watches the folder sees only what changed. Any other file
 * in the folder is removed.
 */
export const hold = (folder: string, files: ReadonlyMap<string, string>): void => {
  mkdirSync(folder, { recursive: true });
  for (const [path, text] of files) {
    const file = join(folder, path);
    if (read(file) === text) continue;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    if (!files.has(relative(folder, file))) rmSync(file);
  }
};

/** Every file in `folder`, as a map from its path inside the folder to its text. A folder that is not there holds nothing. */
export const held = (folder: string): Map<string, string> => {
  const files = new Map<string, string>();
  let entries;
  try {
    entries = readdirSync(folder, { recursive: true, withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    files.set(relative(folder, file), readFileSync(file, "utf8"));
  }
  return files;
};
