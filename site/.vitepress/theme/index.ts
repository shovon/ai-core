// The site's look is VitePress's own. One thing is added: a Mermaid diagram
// written in a page is drawn in the reader's browser. VitePress does not draw
// one itself.
//
// A diagram arrives as `<pre class="mermaid">` holding its code, which is what
// `.vitepress/config.ts` makes of a ```mermaid block. A reader without
// JavaScript sees that code. Mermaid is loaded only by a page that has a
// diagram on it.

import { onContentUpdated } from "vitepress";
import DefaultTheme from "vitepress/theme";

const dark = () => document.documentElement.classList.contains("dark");

/** Draw every diagram on the page, in the colours of the theme that is showing. */
const draw = async () => {
  const diagrams = [...document.querySelectorAll<HTMLElement>("pre.mermaid")];
  if (diagrams.length === 0) return;
  for (const diagram of diagrams) {
    // Mermaid puts the drawing where the code was, so the code is kept to draw from again.
    diagram.dataset.code ??= diagram.textContent ?? "";
    diagram.textContent = diagram.dataset.code;
    diagram.removeAttribute("data-processed");
  }
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({ startOnLoad: false, theme: dark() ? "dark" : "default" });
  await mermaid.run({ nodes: diagrams });
};

/** Draw again whenever the reader changes the theme. Asked for many times, it watches once. */
let watching = false;
const watch = () => {
  if (watching) return;
  watching = true;
  let was = dark();
  new MutationObserver(() => {
    if (dark() === was) return;
    was = dark();
    void draw();
  }).observe(document.documentElement, { attributeFilter: ["class"] });
};

export default {
  extends: DefaultTheme,
  setup() {
    // Runs in the browser, after each page is shown.
    onContentUpdated(() => {
      watch();
      void draw();
    });
  },
};
