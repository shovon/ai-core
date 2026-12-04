# An agent

An agent is a model that is asked again and again, with its tool calls answered in between, until it asks for nothing more. [The loop](/guide/the-loop) writes that as a `for` loop where it is used. This page writes the same loop as a function: it takes a provider and gives one back.

The agent it makes can be asked, read and handed on exactly as a model can.

This one pattern is in the library. The loop below is `looping` from [`@ai-patterns/agent`](/agent/), shown as that package has it, and [the same, from the package](#the-same-from-the-package) is the agent that package makes from it.

## The loop

<<< ../../../packages/agent/looping.ts#looping

- It yields everything as it comes: each chunk of each of the model's turns, and each tool result.
- It begins from whatever the history is waiting on. A history that was stored with calls still waiting is carried on from.
- The calls of one turn are answered at once.
- It keeps nothing. All it knows is in the request it is given.

## A researcher

An agent is the loop with three things filled in: what answers its calls, its instructions, and its tools.

<<< ./researcher.ts#tool

<<< ./researcher.ts#researcher

This researcher replaces a request's `system` and `tools` with its own. Everything else on the request goes to its model as it is.

## Ask it

It is a provider, so `text` reads it:

<<< ./an-agent.test.ts#ask

## Read it as it works

Its stream is everything that happened, in order. Fold it onto the history you hold:

<<< ./an-agent.test.ts#stream

## Ask it again

The agent is a function, and it remembers nothing. What makes it somebody to talk to is the history you keep. Add the next question and ask again:

<<< ./an-agent.test.ts#again

## A call that is not its own

When the model calls a tool the agent has no answer for, the agent stops and leaves the call waiting. Whoever asked can answer it and ask again. That is how an agent asks a person something, or waits to be allowed:

<<< ./an-agent.test.ts#waiting

## The same, from the package

`agent` is the loop with those three things filled in from what you give it: a model, its instructions, and its tools, each tool written whole.

<<< ./an-agent.test.ts#package

- It has one rule the researcher above does not. What a request asks is added to the agent's own, its instructions and its tools both, where the researcher replaces them.
- [The package's own pages](/agent/) say everything else it decides.

## Changing it

Copy the loop and it is yours, so every rule is an edit to it:

- Stop after so many requests, by counting them.
- Answer calls one at a time, by awaiting each in turn.
- Ask before a call runs, in `answer`.

[Change the loop](/guide/change-the-loop) shows each of these on the `for` loop, and they read the same here.

None of the three needs a copy when the agent is made by `agent`. [Around an agent](/patterns/around-an-agent) does each with a function around the agent, or around one of its tools.
