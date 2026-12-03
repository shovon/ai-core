// The examples on the page beside this file. The page shows each one by the
// name of its `#region`, and `npm test` runs them all.

import assert from "node:assert/strict";
// #region fallback
import {
  collect,
  text,
  textPart,
  user,
  type End,
  type Part,
  type Reply,
} from "@ai-patterns/conversation";
import { standIn, type Model } from "./stand-ins.ts";

/** `first`, or `second` when `first` fails before it has said anything. */
const fallback =
  (first: Model, second: Model): Model =>
  async function* (request) {
    let said = false;
    try {
      for await (const chunk of first(request)) {
        said = true;
        yield chunk;
      }
    } catch (error) {
      // What was already shown cannot be taken back, and neither can
      // a request you cancelled.
      if (said || request.signal?.aborted) throw error;
      yield* second(request);
    }
  };
// #endregion fallback

// #region ask
const down: Model = async function* () {
  throw new Error("overloaded");
};
const steady = standIn(() => [textPart("It is Lima.")]);

const question = { messages: [user(textPart("What is the capital of Peru?"))] };

assert.equal(await text(fallback(down, steady)(question)), "It is Lima.");

// A fallback is a provider, so it can be either half of another.
const any = [down, down, steady].reduce(fallback);

assert.equal(await text(any(question)), "It is Lima.");
// #endregion ask

// #region refusal
/** A reply as the chunks it was folded from. `collect` gives it back. */
const chunks = async function* (
  reply: Reply<Part>,
): AsyncGenerator<Part | End> {
  for (const message of reply) {
    if (message.from === "tool") {
      yield* message.content;
      continue;
    }
    const { from, content, end, ...said } = message;
    yield* content;
    if (end) yield { type: "end", reason: end, ...said };
  }
};

/** `first`, or `second` when `first` declines. */
const unlessRefused =
  (first: Model, second: Model): Model =>
  async function* (request) {
    // Nothing of `first` is shown until it is known how its turn ended.
    const reply = await collect(first(request));
    const last = reply.at(-1);
    if (last?.from === "model" && last.end === "refusal")
      yield* second(request);
    else yield* chunks(reply);
  };
// #endregion refusal

// #region declined
const declines: Model = async function* () {
  yield textPart("I cannot");
  yield { type: "end", reason: "refusal" };
};
const careful = unlessRefused(declines, steady);

assert.equal(await text(careful(question)), "It is Lima.");
// #endregion declined

// One that does not decline is passed on as it was.
const whole = await collect(steady(question));
assert.deepEqual(await collect(unlessRefused(steady, down)(question)), whole);
assert.deepEqual(await collect(chunks(whole)), whole);

// Once something has been said, a failure is the caller's to see.
const halfway: Model = async function* () {
  yield textPart("It is");
  throw new Error("the line dropped");
};
await assert.rejects(text(fallback(halfway, steady)(question)), /line dropped/);

// A request that was cancelled is not tried again elsewhere.
const cancelled = new AbortController();
cancelled.abort();
let tried = false;
const never: Model = (request) => ((tried = true), steady(request));
await assert.rejects(
  text(fallback(down, never)({ ...question, signal: cancelled.signal })),
  /overloaded/,
);
assert.equal(tried, false);
