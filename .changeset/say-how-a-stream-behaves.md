---
"@ai-patterns/conversation": patch
---

The README now says how a stream behaves, and what a failed one leaves behind. No code has changed.

- "Stream" says that nothing is sent until the stream is first read, that leaving the loop early stops the request, and that a failed or cancelled request makes the stream throw.
- A new part, "When the stream throws", says what to do with the turn that was arriving. It has no `end`, it is not an answer, and it is left out of the history before asking again.
- "Write a provider" asks the same four things of a provider: send nothing until read, stop when the reader leaves, obey the request's `signal`, and throw on failure without yielding an `end`.
