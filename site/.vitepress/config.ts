// The site's entry point. The three READMEs are read here, cut into pages, and
// written to `pages/`, which is what VitePress builds. `pages/` is made anew
// each time and is not checked in: to change what a page says, change the
// README it was cut from.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { defineConfig } from "vitepress";
import { hold } from "../folder.ts";
import { slug } from "../markdown.ts";
import { address, site, type Page, type Source } from "../pages.ts";

const repo = fileURLToPath(new URL("../..", import.meta.url));
const pages = fileURLToPath(new URL("../pages", import.meta.url));

const readmes = {
  start: "README.md",
  guide: "packages/parts/README.md",
  anthropic: "packages/anthropic-provider/README.md",
};

const read = (file: string): Source => ({ file, text: readFileSync(join(repo, file), "utf8") });

/** Read the READMEs, write the pages they make, and give the pages back. */
const make = () => {
  const made = site({ start: read(readmes.start), guide: read(readmes.guide), anthropic: read(readmes.anthropic) });
  const all = [made.start, ...made.guide, ...made.anthropic];
  hold(pages, new Map(all.map((page) => [`${page.path}.md`, page.text])));
  return made;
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
  markdown: { anchor: { slugify: slug } },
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
    ],
    socialLinks: [{ icon: "github", link: "https://github.com/shovon/ai-patterns" }],
  },
  vite: {
    plugins: [
      {
        // While `npm run dev` is up, a saved README is cut again. A new or
        // renamed section shows in the sidebar after a restart.
        name: "pages-from-readmes",
        configureServer(server) {
          const watched = Object.values(readmes).map((file) => join(repo, file));
          server.watcher.add(watched);
          server.watcher.on("change", (file) => {
            if (watched.includes(file)) make();
          });
        },
      },
    ],
  },
});
