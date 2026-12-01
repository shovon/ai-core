// The site's entry point. The three READMEs are read here, cut into pages, and
// written to `pages/`, which is what VitePress builds. What is in `written/`
// goes there too, as it is: the pages written for the site alone, and the
// files they show. `pages/` is made anew each time and is not checked in: to
// change what a page says, change the README it was cut from, or its file in
// `written/`.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { defineConfig } from "vitepress";
import { held, hold } from "../folder.ts";
import { slug } from "../markdown.ts";
import { address, site, written, type Page, type Source } from "../pages.ts";

const repo = fileURLToPath(new URL("../..", import.meta.url));
const pages = fileURLToPath(new URL("../pages", import.meta.url));
const own = fileURLToPath(new URL("../written", import.meta.url));

const readmes = {
  start: "README.md",
  guide: "packages/parts/README.md",
  anthropic: "packages/anthropic-provider/README.md",
};

const read = (file: string): Source => ({ file, text: readFileSync(join(repo, file), "utf8") });

/** Read the READMEs and what is in `written/`, write the pages they make, and give the pages back. */
const make = () => {
  const cut = site({ start: read(readmes.start), guide: read(readmes.guide), anthropic: read(readmes.anthropic) });
  const fromReadmes = new Map([cut.start, ...cut.guide, ...cut.anthropic].map((page) => [`${page.path}.md`, page.text]));
  const asWritten = held(own);
  for (const file of asWritten.keys())
    if (fromReadmes.has(file)) throw new Error(`written/${file} is where a page cut from a README goes.`);
  hold(pages, new Map([...fromReadmes, ...asWritten]));

  const closer = [...asWritten]
    .filter(([file]) => file.startsWith("a-closer-look/") && file.endsWith(".md"))
    .map(([file, text]) => written(file, text))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  return { ...cut, closer };
};

const made = make();

const entry = (page: Page) => ({ text: page.title, link: address(page) });

export default defineConfig({
  title: "ai-patterns",
  description: "Plain values and functions for talking to a model, in TypeScript.",
  // GitHub Pages serves a repo's site under the repo's name.
  base: "/ai-patterns/",
  srcDir: "pages",
  // A heading gets the name GitHub gives it, so a link written in a README
  // finds the same heading here.
  markdown: {
    anchor: { slugify: slug },
    // A ```mermaid block is left as its code, for `theme/index.ts` to draw in
    // the reader's browser.
    config(md) {
      const fence = md.renderer.rules.fence!;
      md.renderer.rules.fence = (tokens, at, ...rest) => {
        const token = tokens[at]!;
        return token.info.trim() === "mermaid"
          ? `<pre class="mermaid" v-pre>${md.utils.escapeHtml(token.content)}</pre>\n`
          : fence(tokens, at, ...rest);
      };
    },
  },
  themeConfig: {
    search: { provider: "local" },
    outline: [2, 3],
    nav: [
      { text: "Guide", link: address(made.guide[0]!) },
      { text: "Anthropic", link: address(made.anthropic[0]!) },
      { text: "Write a provider", link: "/guide/write-a-provider" },
    ],
    sidebar: [
      { text: "Start", link: address(made.start) },
      { text: "Guide", items: made.guide.map(entry) },
      { text: "Anthropic", items: made.anthropic.map(entry) },
      { text: "A closer look", items: made.closer.map(entry) },
    ],
    socialLinks: [{ icon: "github", link: "https://github.com/shovon/ai-patterns" }],
  },
  vite: {
    plugins: [
      {
        // While `npm run dev` is up, a saved README or a file in `written/`
        // makes the pages again. A new page, or a new or renamed section,
        // shows in the sidebar after a restart.
        name: "pages-from-readmes",
        configureServer(server) {
          const watched = Object.values(readmes).map((file) => join(repo, file));
          server.watcher.add([...watched, own]);
          server.watcher.on("all", (_, file) => {
            if (watched.includes(file) || file.startsWith(own)) make();
          });
        },
      },
    ],
  },
});
