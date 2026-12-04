// The second of the two fallbacks: for a provider that declines. The site's
// page "A fallback" shows this file from its import to the end of
// `unlessRefused`.

// #region unless-refused
import {
  isEnd,
  type End,
  type Part,
  type Takes,
} from "@ai-patterns/conversation";

/** `first`, or `second` when `first` declines. */
export const unlessRefused =
  <R, Out extends Part>(
    first: Takes<R, Out>,
    second: Takes<R, Out>,
  ): Takes<R, Out> =>
  async function* (request) {
    // Nothing of `first` is shown until it is known how it ended.
    const held: (Out | End)[] = [];
    for await (const chunk of first(request)) held.push(chunk);
    const last = held.at(-1);
    if (last !== undefined && isEnd(last) && last.reason === "refusal")
      yield* second(request);
    else yield* held;
  };
// #endregion unless-refused
