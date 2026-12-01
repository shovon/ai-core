// The examples on the page beside this file. The page shows each one by the
// name of its `#region`, and `npm test` runs them all. Lines are kept short
// enough to be read on the page without scrolling sideways.

import assert from "node:assert/strict";
// #region model
import {
  collect,
  pendingToolCalls,
  toolResult,
  user,
  type AnyMessage,
  type Provider,
  type TextPart,
  type ToolCall,
} from "@ai-patterns/parts";

// It reads the history and writes one turn. It keeps nothing.
const model: Provider<AnyMessage, TextPart | ToolCall> =
  async function* ({ messages }) {
    if (messages.at(-1)?.from === "tool")
      yield { type: "text", text: "It is 18°C in Paris." };
    else
      yield {
        type: "tool_call",
        id: "1",
        name: "get_weather",
        input: { city: "Paris" },
      };
    yield { type: "end", reason: "stop" };
  };
// #endregion model

// #region ask
const history: AnyMessage[] = [user("How warm is it in Paris?")];

history.push(...(await collect(model({ messages: history }))));

// The model wrote a turn that asks for the weather. Nothing ran.
const [call] = pendingToolCalls(history);

assert.equal(history.at(-1)?.from, "model");
assert.equal(call?.name, "get_weather");
assert.deepEqual(call?.input, { city: "Paris" });
// #endregion ask

assert.ok(call);

// #region run
// Finding the weather is your code. Here it is a made-up reading.
const readings: Record<string, string> = { Paris: "18°C" };

const answer = (asked: ToolCall) => {
  const { city } = asked.input as { city: string };
  return toolResult(asked, readings[city] ?? "No reading.");
};

history.push({ from: "tool", content: [answer(call)] });
// #endregion run

// #region again
history.push(...(await collect(model({ messages: history }))));

assert.deepEqual(
  history.map((message) => message.from),
  ["user", "model", "tool", "model"],
);
assert.deepEqual(history.at(-1)?.content, [
  { type: "text", text: "It is 18°C in Paris." },
]);
// #endregion again

// #region loop
const run = async (messages: AnyMessage[]) => {
  for (;;) {
    // Ask the model, and keep what it wrote.
    messages.push(...(await collect(model({ messages }))));

    // An unfinished turn goes back as it is.
    const last = messages.at(-1);
    if (last?.from === "model" && last.end === "pause") continue;

    // A turn that asks for nothing ends the loop.
    const calls = pendingToolCalls(messages);
    if (calls.length === 0) return messages;

    // Do what it asked, and say what came of it.
    messages.push({ from: "tool", content: calls.map(answer) });
  }
};

// The loop comes to the same history as the steps taken by hand.
const looped = await run([user("How warm is it in Paris?")]);

assert.deepEqual(looped, history);
// #endregion loop

// #region stopped
const final = looped.at(-1);

assert.ok(final?.from === "model" && final.end === "stop");
// #endregion stopped
