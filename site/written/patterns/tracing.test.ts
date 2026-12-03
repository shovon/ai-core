// The examples on the page beside this file. The page shows each one by the
// name of its `#region`, and `npm test` runs them all.

import assert from "node:assert/strict";
// #region traced
import {
  isEnd,
  isToolCall,
  text,
  textPart,
  user,
} from "@ai-patterns/conversation";
import { researcherWith } from "./researcher.ts";
import { researcherModel, type Model } from "./stand-ins.ts";

/** `model`, with a line handed to `see` for what goes in and out. */
const traced =
  (who: string, model: Model, see: (line: string) => void): Model =>
  async function* (request) {
    see(`${who}: asked, with ${request.messages.length} messages`);
    try {
      for await (const chunk of model(request)) {
        if (isToolCall(chunk)) see(`${who}: calls ${chunk.name}`);
        if (isEnd(chunk))
          see(`${who}: ${chunk.reason}, ${chunk.usage?.output} tokens`);
        yield chunk;
      }
    } catch (error) {
      see(`${who}: failed, ${String(error)}`);
      throw error;
    }
  };
// #endregion traced

// #region ask
const lines: string[] = [];
const see = (line: string) => void lines.push(line);

// Around the model inside the agent, and around the agent itself.
const researcher = traced(
  "researcher",
  researcherWith(traced("its model", researcherModel, see)),
  see,
);

const question = { messages: [user(textPart("What is the capital of Peru?"))] };
await text(researcher(question));

assert.deepEqual(lines, [
  "researcher: asked, with 1 messages",
  "its model: asked, with 1 messages",
  "its model: calls look_up",
  "researcher: calls look_up",
  "its model: stop, 5 tokens",
  "researcher: stop, 5 tokens",
  "its model: asked, with 3 messages",
  "its model: stop, 5 tokens",
  "researcher: stop, 5 tokens",
]);
// #endregion ask

// What comes out is what went in: tracing changes nothing that is read.
assert.equal(
  await text(traced("x", researcherWith(researcherModel), () => {})(question)),
  await text(researcherWith(researcherModel)(question)),
);

// A failure is seen, and still reaches whoever asked.
const down: Model = async function* () {
  throw new Error("overloaded");
};
const seen: string[] = [];
await assert.rejects(
  text(traced("model", down, (line) => void seen.push(line))(question)),
  /overloaded/,
);
assert.deepEqual(seen.at(-1), "model: failed, Error: overloaded");
