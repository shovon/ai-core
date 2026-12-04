// The examples on the page beside this file. The page shows each one by the
// name of its `#region`, and `npm test` runs them all. Lines are kept short
// enough to be read on the page without scrolling sideways.

import assert from "node:assert/strict";
// #region watched
import {
  append,
  isText,
  isToolCall,
  text,
  textPart,
  totalUsage,
  user,
  type AnyMessage,
  type End,
  type Part,
  type Takes,
  type ToolCall,
} from "@ai-patterns/conversation";
import { agent, tool } from "@ai-patterns/agent";
import { leadModel, researcherModel } from "./stand-ins.ts";

/** `provider`, with every chunk it yields handed to `see` as well. */
const watched =
  <R, Out extends Part>(
    provider: Takes<R, Out>,
    see: (chunk: Out | End) => void,
  ): Takes<R, Out> =>
  async function* (request) {
    for await (const chunk of provider(request)) {
      see(chunk);
      yield chunk;
    }
  };
// #endregion watched

// #region agents
const capitals: Record<string, string> = {
  "the capital of Peru": "Lima",
  "the capital of France": "Paris",
};

const researcher = agent(
  researcherModel,
  [textPart("You are a researcher. Look up what you need, then answer.")],
  [
    tool(
      {
        name: "look_up",
        description: "Look a fact up.",
        schema: {
          type: "object",
          properties: { about: { type: "string" } },
          required: ["about"],
        },
      },
      async ({ about }) => [textPart(capitals[about] ?? "not known")],
    ),
  ],
);

/** A lead whose one tool hands each task to `ask`, and gives back its answer. */
const leadWith = (
  ask: (
    task: string,
    signal: AbortSignal | undefined,
    call: ToolCall,
  ) => Promise<string>,
) =>
  agent(
    leadModel,
    [textPart("You are the lead. Hand out what has to be found out.")],
    [
      tool(
        {
          name: "research",
          description: "Give a researcher one thing to find out.",
          schema: {
            type: "object",
            properties: { task: { type: "string" } },
            required: ["task"],
          },
        },
        // A runner is given the call as well: the third thing here.
        async ({ task }, signal, call) => [
          textPart(await ask(task, signal, call)),
        ],
      ),
    ],
  );

const question = [user(textPart("What are the capitals of Peru and France?"))];
// #endregion agents

// #region see
const lines: string[] = [];

const lead = leadWith((task, signal) => {
  // The researcher, watched for this one run. Each line says whose it is.
  const inView = watched(researcher, (chunk) => {
    if (isToolCall(chunk)) lines.push(`${task} → calls ${chunk.name}`);
    if (isText(chunk)) lines.push(`${task} → ${chunk.text}`);
  });
  return text(inView({ messages: [user(textPart(task))], signal }));
});

assert.equal(
  await text(lead({ messages: question })),
  "It is Lima. It is Paris.",
);

// The two researchers worked at once, so their lines are mixed together.
// Each one's own lines are in order.
const of = (task: string) => lines.filter((line) => line.startsWith(task));
assert.deepEqual(of("What is the capital of Peru?"), [
  "What is the capital of Peru? → calls look_up",
  "What is the capital of Peru? → It is Lima.",
]);
assert.deepEqual(of("What is the capital of France?"), [
  "What is the capital of France? → calls look_up",
  "What is the capital of France? → It is Paris.",
]);
// #endregion see

// #region keep
// What each researcher did, under the id of the call it was done for.
const runs = new Map<string, readonly AnyMessage[]>();

const keeping = leadWith(async (task, signal, call) => {
  // A history of this run's own, begun with the task and folded as it goes.
  let work: readonly AnyMessage[] = [user(textPart(task))];
  const inView = watched(researcher, (chunk) => {
    work = append(work, chunk);
  });
  const answer = await text(inView({ messages: work, signal }));
  runs.set(call.id, work);
  return answer;
});

let history: readonly AnyMessage[] = question;
for await (const chunk of keeping({ messages: history })) {
  history = append(history, chunk);
}

// The lead's history: its two calls, and what each researcher answered.
assert.deepEqual(
  history.map((message) => message.from),
  ["user", "model", "tool", "model"],
);

// Each call the lead made leads to what was done for it: the task, a call,
// its result, the answer.
const made = history.flatMap((message) =>
  message.from === "model" ? message.content.filter(isToolCall) : [],
);
assert.deepEqual(
  made.map((call) => call.id),
  ["peru", "france"],
);
for (const call of made)
  assert.deepEqual(
    runs.get(call.id)!.map((message) => message.from),
    ["user", "model", "tool", "model"],
  );

// The lead's history counts the lead's two requests alone. Each stand-in
// turn costs 5 tokens of output, and the researchers made four more.
const theirs = made.map((call) => totalUsage(runs.get(call.id)!).output);
assert.equal(totalUsage(history).output, 10);
assert.deepEqual(theirs, [10, 10]);
// #endregion keep

// Two runs, and no more: one for each call.
assert.equal(runs.size, 2);

// What comes out is what went in: watching changes nothing that is read.
const unwatched = leadWith((task, signal) =>
  text(researcher({ messages: [user(textPart(task))], signal })),
);
const plain: Part[] = [];
for await (const chunk of unwatched({ messages: question })) plain.push(chunk);
const seen: Part[] = [];
for await (const chunk of watched(unwatched, () => {})({ messages: question }))
  seen.push(chunk);
assert.deepEqual(seen, plain);

// A failure passes through the wrapper as it was thrown, and the lead reads it.
const away = watched<Parameters<typeof researcher>[0], Part>(() => {
  throw new Error("the researcher is away");
}, () => {});
const letDown = leadWith((task, signal) =>
  text(away({ messages: [user(textPart(task))], signal })),
);
assert.equal(
  await text(letDown({ messages: question })),
  "the researcher is away the researcher is away",
);
