# Sub-agents

An agent can hand work to another agent. Nothing new is needed for it: one agent has a tool, and a call to that tool is answered by asking the other.

The other may be anything that is a provider: a model, an [agent](/patterns/an-agent), or something made from several.

## A lead

This lead has one tool, `research`. Each call is answered by asking the researcher it was given:

<<< ./sub-agents.test.ts#lead

- The researcher starts from the task alone. It never sees the lead's history.
- It is run to its end, and its answer is the result of the call.
- A researcher that fails, or does not end on an answer, makes `text` throw. The lead's model reads that as a failed call, and carries on.

## Ask it

The stand-in for the lead's model hands out two tasks in one turn:

<<< ./sub-agents.test.ts#ask

- Both researchers work at once, because the loop answers the calls of one turn together.
- The lead's history holds what each researcher reported, and nothing of how it got there.

## What is not in the lead's stream

The lead's stream holds the lead's own turns and the results of its calls. What a researcher did on the way is not in it.

- To watch a researcher at work, wrap it. [Tracing](/patterns/tracing) is a few lines.
- To keep what a researcher did, use `collect` where this page uses `text`, and store the reply.
- `totalUsage` over the lead's history counts the lead's requests alone. A researcher's cost is in its own reply.
