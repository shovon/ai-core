// The examples on the page beside this file. The page shows each one by the
// name of its `#region`, and `npm test` runs them all.

import assert from "node:assert/strict";
// #region router
import {
  text,
  user,
  type AnyMessage,
  type Request,
} from "@ai-patterns/conversation";
import { lastAsked, says, standIn, type Model } from "./stand-ins.ts";

type Pick = (request: Request<AnyMessage>) => Model | Promise<Model>;

/** A provider that hands each request to the one `pick` chooses. */
const routed = (pick: Pick): Model =>
  async function* (request) {
    yield* (await pick(request))(request);
  };
// #endregion router

// #region rule
const quick = standIn(() => [says("A quick answer.")]);
const thorough = standIn(() => [says("A thorough answer.")]);

// By a rule of your own: here, how much there is to read.
const bySize = routed((request) =>
  JSON.stringify(request.messages).length < 200 ? quick : thorough,
);

const short = { messages: [user("Hi.")] };
const long = { messages: [user("Read this. ".repeat(40))] };

assert.equal(await text(bySize(short)), "A quick answer.");
assert.equal(await text(bySize(long)), "A thorough answer.");
// #endregion rule

// #region model
// By asking a model: this one says which kind of question it is.
const sorter = standIn((asked) => [
  says(/capital/.test(lastAsked(asked)) ? "geography" : "other"),
]);
const desks: Record<string, Model> = {
  geography: standIn(() => [says("It is Lima.")]),
  other: standIn(() => [says("I cannot help with that.")]),
};

const byKind = routed(async ({ messages, signal }) => {
  const kind = await text(sorter({ messages, signal }));
  return desks[kind] ?? desks.other!;
});

const peru = { messages: [user("What is the capital of Peru?")] };
const joke = { messages: [user("Tell me a joke.")] };

assert.equal(await text(byKind(peru)), "It is Lima.");
assert.equal(await text(byKind(joke)), "I cannot help with that.");
// #endregion model

// A router that always picks the same provider is that provider.
assert.equal(await text(routed(() => quick)(short)), await text(quick(short)));
