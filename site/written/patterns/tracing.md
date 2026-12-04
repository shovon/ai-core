# Tracing

To see what a provider does, wrap it. The wrapper is a provider: it reads the request on the way in, reads each chunk on the way out, and hands both on unchanged.

<<< ./tracing.test.ts#traced

- `see` is yours: a log line here, and as easily a span, a counter or a file.
- The `end` that closes a turn carries the reason, the cost, and the provider's name for the response and the model. [What the provider said of a response](/guide/what-the-provider-said-of-a-response) lists all of it.
- A failure is seen and thrown again, as it was.

## Around anything

It goes around a model, around an agent, or around both:

<<< ./tracing.test.ts#ask

The inner one sees each request the agent makes. The outer one sees the agent as its caller does: one request in, and every turn and call that came out.

This is also how to watch a [sub-agent](/patterns/sub-agents), whose work is not in the stream of the agent that called it. [Watching a sub-agent](/patterns/watching-a-sub-agent) goes one step on: what the sub-agent does is given to a reader that asks, in the stream it reads.

## What it cannot see

A wrapper sees the request and the parts. It does not see what was sent over the wire, or the response's headers. For those, see [Make the call yourself](/anthropic/make-the-call-yourself).
