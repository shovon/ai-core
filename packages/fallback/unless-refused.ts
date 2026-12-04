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

/**
 * `first`, or `second` when `first` declines.
 *
 * The two need not be alike. What comes back takes a request that both take,
 * and gives the parts of either.
 */
export const unlessRefused =
  <R1, R2, First extends Part, Second extends Part>(
    first: Takes<R1, First>,
    second: Takes<R2, Second>,
  ): Takes<R1 & R2, First | Second> =>
  async function* (request) {
    // Nothing of `first` is shown until it is known how it ended.
    const held: (First | End)[] = [];
    for await (const chunk of first(request)) held.push(chunk);
    const last = held.at(-1);
    if (last !== undefined && isEnd(last) && last.reason === "refusal")
      yield* second(request);
    else yield* held;
  };
// #endregion unless-refused
