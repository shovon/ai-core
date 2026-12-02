# A pipeline

A pipeline is several providers in a row. The first is asked the question, and each one after it is asked what the one before answered.

## Two in a row

<<< ./a-pipeline.test.ts#pipeline

- The first is run to its end before the second is asked. Only the second one's stream is seen.
- The second is asked the first one's answer and nothing else: not the question, and not the request's `system` or `tools`.
- A first one that does not end on an answer makes `text` throw, and the pipeline's stream throws with it.

<<< ./a-pipeline.test.ts#ask

## More than two

A pipeline is a provider, so it can be a stage of another. Any number of stages is `reduce`:

<<< ./a-pipeline.test.ts#many

However the stages are paired, the answer is the same.

## Changing it

- To hand the second one more than the answer, build its messages your own way: the question and the answer both, say.
- To watch an earlier stage, wrap it. See [Tracing](/patterns/tracing).
