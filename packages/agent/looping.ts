// The loop of an agent, as a function from a provider to a provider. The
// site's page "An agent" shows this file from its first import to the end of
// `looping`, for a reader to copy and change.

// #region looping
import {
  append,
  pendingToolCalls,
  type AnyMessage,
  type Part,
  type Takes,
  type ToolCall,
  type ToolResult,
} from "@ai-patterns/conversation";

/** The result of a call, or nothing when the call is not this agent's. */
export type Answer = (
  call: ToolCall,
  signal?: AbortSignal,
) => Promise<ToolResult | undefined> | ToolResult | undefined;

type Asked = { messages: readonly AnyMessage[]; signal?: AbortSignal };

const isPaused = (message: AnyMessage | undefined) =>
  message?.from === "model" && message.end === "pause";

/** Asks `model` again and again, until no call of its own is waiting. */
export const looping =
  <R extends Asked, Out extends Part>(
    model: Takes<R, Out | ToolResult>,
    answer: Answer,
  ): Takes<R, Out | ToolResult> =>
  async function* (request) {
    const { signal } = request;
    let messages = request.messages;
    let calls = pendingToolCalls(messages);
    for (;;) {
      // Answer what is waiting, all at once.
      const answered = await Promise.all(
        calls.map((call) => answer(call, signal)),
      );
      const results = answered.filter((result) => result !== undefined);
      for (const result of results) {
        yield result;
        messages = append(messages, result);
      }
      // A call with no answer here is the caller's to answer.
      if (results.length < calls.length) return;

      // Ask the model, and again for as long as its turn is paused.
      do {
        for await (const chunk of model({ ...request, messages })) {
          yield chunk;
          messages = append(messages, chunk);
        }
      } while (isPaused(messages.at(-1)));

      calls = pendingToolCalls(messages);
      if (calls.length === 0) return;
    }
  };
// #endregion looping
