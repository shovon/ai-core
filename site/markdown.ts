// Markdown read as lines of text. Nothing here knows what the pages are, or
// whose they are.

type Line = { text: string; code: boolean };

/** Each line of a document, and whether it is in a fenced code block. The fences themselves count as in one. */
const lines = (markdown: string): Line[] => {
  let fenced = false;
  return markdown.split("\n").map((text) => {
    const fence = /^\s*```/.test(text);
    const code = fenced || fence;
    if (fence) fenced = !fenced;
    return { text, code };
  });
};

/** What a line says as a heading, if it is one. */
const heading = (line: Line): { level: number; text: string } | undefined => {
  const found = line.code ? null : /^(#{1,6}) +(.*?)\s*$/.exec(line.text);
  return found ? { level: found[1]!.length, text: found[2]! } : undefined;
};

/** The name GitHub gives a heading, as it stands after `#` in a link to it. */
export const slug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M} _-]/gu, "")
    .replaceAll(" ", "-");

export type Heading = { level: number; text: string; anchor: string };

/**
 * The headings of a document, in order. A heading's `anchor` is the name
 * GitHub gives it in this document: the second heading with the same words
 * ends in `-1`, the third in `-2`.
 */
export const headings = (markdown: string): Heading[] => {
  const seen = new Map<string, number>();
  return lines(markdown).flatMap((line) => {
    const found = heading(line);
    if (!found) return [];
    const name = slug(found.text);
    const before = seen.get(name) ?? 0;
    seen.set(name, before + 1);
    return [{ ...found, anchor: before === 0 ? name : `${name}-${before}` }];
  });
};

/**
 * A document cut before each heading of one level. The first piece is what
 * comes before the first such heading, and is empty when there is nothing.
 * Joined with a line break, the pieces are the document again.
 */
export const cut = (markdown: string, level: number): string[] => {
  const pieces: string[][] = [[]];
  for (const line of lines(markdown)) {
    if (heading(line)?.level === level) pieces.push([]);
    pieces.at(-1)!.push(line.text);
  }
  return pieces.map((piece) => piece.join("\n"));
};

/** The same text with each heading one level higher: `##` becomes `#`. A `#` stays as it is. */
export const raise = (markdown: string): string =>
  lines(markdown)
    .map((line) => ((heading(line)?.level ?? 1) > 1 ? line.text.slice(1) : line.text))
    .join("\n");

/** The same text with the target of each link put through `to`. Code is left alone, in a block or within a line. */
export const relink = (markdown: string, to: (target: string) => string): string =>
  lines(markdown)
    .map((line) =>
      line.code
        ? line.text
        : line.text
            .split(/(`[^`]*`)/)
            .map((part, i) =>
              i % 2 === 1 ? part : part.replace(/\]\(([^)\s]+)\)/g, (_, target: string) => `](${to(target)})`),
            )
            .join(""),
    )
    .join("\n");
