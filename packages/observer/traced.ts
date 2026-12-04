// A provider that tells a function of yours what happens to it. The site's
// page "Tracing" shows this file from its import to the end of `traced`, for
// a reader to copy and change.

// #region traced
import type { End, Part, Takes } from "@ai-patterns/conversation";

/**
 * One thing that happened to a provider. It is asked once, gives its chunks,
 * and ends in one of three ways: it was read to its end, it failed, or
 * whoever was reading left.
 */
export type Seen<R, Out extends Part> =
  | { type: "asked"; request: R }
  | { type: "chunk"; chunk: Out | End }
  | { type: "finished" }
  | { type: "failed"; error: unknown }
  | { type: "left" };

/** `provider`, with all that happens to it handed to `see` as it happens. */
export const traced =
  <R, Out extends Part>(
    provider: Takes<R, Out>,
    see: (seen: Seen<R, Out>) => void,
  ): Takes<R, Out> =>
  async function* (request) {
    see({ type: "asked", request });
    // Leaving is the one way to end that runs no line of this function.
    let ended: Seen<R, Out> = { type: "left" };
    try {
      for await (const chunk of provider(request)) {
        see({ type: "chunk", chunk });
        yield chunk;
      }
      ended = { type: "finished" };
    } catch (error) {
      ended = { type: "failed", error };
      throw error;
    } finally {
      see(ended);
    }
  };
// #endregion traced
