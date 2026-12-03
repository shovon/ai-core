// The examples on the page beside this file. The page shows each one by the
// name of its `#region`, and `npm test` runs them all. Lines are kept short
// enough to be read on the page without scrolling sideways.

import assert from "node:assert/strict";
// #region ask
import {
  append,
  pendingToolCalls,
  text,
  textPart,
  toolResult,
  user,
  type AnyMessage,
} from "@ai-patterns/conversation";
import { looping } from "./looping.ts";
import { researcherWith } from "./researcher.ts";
import {
  calls,
  researcherModel,
  scripted,
  textIn,
} from "./stand-ins.ts";

const researcher = researcherWith(researcherModel);

const said = await text(
  researcher({ messages: [user(textPart("What is the capital of Peru?"))] }),
);

assert.equal(said, "It is Lima.");
// #endregion ask

// #region stream
let history: readonly AnyMessage[] = [
  user(textPart("What is the capital of Peru?")),
];

for await (const chunk of researcher({ messages: history })) {
  // Show `chunk` here: a piece of text, a call, a result.
  history = append(history, chunk);
}

// The question, the model's call, the result, the model's answer.
assert.deepEqual(
  history.map((message) => message.from),
  ["user", "model", "tool", "model"],
);
// #endregion stream

// #region again
history = [...history, user(textPart("And of France?"))];

for await (const chunk of researcher({ messages: history })) {
  history = append(history, chunk);
}

// Four more messages: the second question, and three in answer to it.
assert.equal(history.length, 8);
assert.equal(textIn(history.at(-1)!.content), "It is Paris.");
// #endregion again

// #region waiting
// This model asks the person something. The agent has no such tool.
const unsure = scripted(
  [calls("1", "ask_person", { question: "Which country?" })],
  [textPart("Then it is Lima.")],
);
const careful = researcherWith(unsure);

let talk: readonly AnyMessage[] = [user(textPart("What is the capital?"))];
for await (const chunk of careful({ messages: talk })) {
  talk = append(talk, chunk);
}

// The agent stopped, and the call is waiting for whoever asked.
const [waiting] = pendingToolCalls(talk);
assert.equal(waiting?.name, "ask_person");

// Answer it, and ask again: the agent goes on from there.
talk = append(talk, toolResult(waiting!, [textPart("Peru")]));
assert.equal(await text(careful({ messages: talk })), "Then it is Lima.");
// #endregion waiting

// A loop with nothing to answer its calls is the model itself.
const plain = looping(scripted([textPart("Hello.")]), () => undefined);
assert.equal(await text(plain({ messages: [user(textPart("Hi."))] })), "Hello.");
