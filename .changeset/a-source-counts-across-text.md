---
"@ai-patterns/conversation": minor
---

A source now supports all the text directly before it, not only the one text part before it. So how text is cut into parts never changes what a history means: text parts one after another mean the same as one part with their texts joined.

- New: `supported(content, at)` reads the text a source supports, for the source at place `at` in a turn's content. However that text is cut into parts, it gives the same answer.
- `span` counts back across every text part in a row before the source. With no `span`, a `span` of 0 or one longer than the text, a source supports all of that text.
- Sources in a row share the text, each by its own `span`. Text after a source belongs to the sources after it.

What may break: code of your own that read a source's text from the one part before it. It gave a different answer when two text parts sat in a row, which a reply folded by `append` or `collect` never has. Use `supported` in its place.
