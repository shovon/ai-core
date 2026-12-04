# Tracing

To see what a provider does, wrap it. The wrapper is a provider: it reads the request on the way in, reads each chunk on the way out, and hands both on unchanged.

<<< ../../../packages/observer/traced.ts#traced

- **`see` is yours.** It is handed plain values: what was asked, each chunk, and how the run ended. What to make of them is for you to say: a log line, a span, a counter or a file.
- **Every run ends in one of three ways, and `see` is told which.** It was read to its end, it failed, or whoever was reading left. So whatever `see` opens when a run is asked, it can close.
- **A failure is seen and thrown again, as it was.**

This is `traced` in `@ai-patterns/observer`. Use it from there, or copy it from here and change it.

```sh
npm install @ai-patterns/conversation @ai-patterns/observer
```

[Trace a provider](/observer/trace-a-provider) lists what `see` is handed, and when.

## Lines of your own

`traced` decides no wording. Here is a `see` that writes a line for what is worth one, under a name:

<<< ./tracing.test.ts#lines

The `end` that closes a turn carries the reason, the cost, and the provider's name for the response and the model. [What the provider said of a response](/guide/what-the-provider-said-of-a-response) lists all of it.

## Around anything

It goes around a model, around an agent, or around both:

<<< ./tracing.test.ts#ask

The inner one sees each request the agent makes. The outer one sees the agent as its caller does: one request in, and every turn and call that came out.

This is also how to watch a [sub-agent](/patterns/sub-agents), whose work is not in the stream of the agent that called it. [Watching a sub-agent](/patterns/watching-a-sub-agent) goes one step on: what the sub-agent does is given to a reader that asks, in the stream it reads.

## From asked to ended

A run is asked once and ends once, so something can be kept from the one to the other. Here, how long it took:

<<< ./tracing.test.ts#span

`timed()` is called for each provider that is traced, and holds one run at a time. A provider asked twice at once needs a `see` that tells its runs apart, by the request it is handed when each is asked.

## What it cannot see

A wrapper sees the request and the parts. It does not see what was sent over the wire, or the response's headers. For those, see [Make the call yourself](/anthropic/make-the-call-yourself).
