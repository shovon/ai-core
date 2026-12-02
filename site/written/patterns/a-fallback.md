# A fallback

A fallback is a second provider for when the first cannot answer. There are two cases, and they are not written the same way.

## When the first fails

A provider that fails throws. If it throws before it has said anything, the second can take its place and nobody is the wiser:

<<< ./a-fallback.test.ts#fallback

- Once a chunk has been yielded it has been shown, and cannot be taken back. A failure after that is passed on.
- A request you cancelled also throws. It is not tried again.

<<< ./a-fallback.test.ts#ask

## When the first declines

A provider that declines does not throw. Its turn ends with `refusal`, and that is only known at the end of the turn, after whatever it said on the way.

So this one holds the first reply back until it is whole:

<<< ./a-fallback.test.ts#refusal

- Nothing of the first is shown while it works. That is the price of being able to take it back.
- A reply that is kept is yielded again as the chunks it was folded from, so whoever reads the stream gets the same reply.

<<< ./a-fallback.test.ts#declined

Anthropic can do this on its side, for its own models, and then nothing is held back. See [Fallbacks](/anthropic/betas#fallbacks).
