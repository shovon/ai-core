# Watching a sub-agent

An agent that is a tool of another agent is out of sight. The lead's history holds what the [sub-agent](/patterns/sub-agents) answered, and nothing of the steps it took or what they cost.

To see it, wrap it. The wrapper is a provider, like what it goes around. It hands every chunk on unchanged, and gives each one to a function of yours on the way.

## The wrapper

<<< ./watching-a-sub-agent.test.ts#watched

- `see` is yours. It is given every chunk the provider yields: a piece of text, a call, a result, the end of a turn.
- It goes around anything that is a provider: a model, an agent, or something made from several.
- A failure passes through as it was thrown.
- `traced` on [Tracing](/patterns/tracing) is the same idea with one thing decided: what it sees, it writes as a line of text.

## A lead and a researcher

Both are made by `agent`. The lead has one tool, and its runner is handed in, so that each example below can say how a researcher is asked:

<<< ./watching-a-sub-agent.test.ts#agents

## See it work

The wrapper goes around the researcher, inside the lead's tool. It is made for each run, so `see` knows which task the work is for:

<<< ./watching-a-sub-agent.test.ts#see

- The lead is as it was. Its model reads the researcher's answer, and nothing of what was seen.
- The stand-in for the lead's model hands out two tasks in one turn, so two researchers work at once.

## Keep what it did

A sub-agent's stream folds onto a history as any stream does. Give each run a history of its own, kept under the id of the call it was done for, and what it did can be stored, shown later, or counted:

<<< ./watching-a-sub-agent.test.ts#keep

- `text` still reads the answer, and still throws unless the researcher finished.
- A runner is given the call as well as its input. The call's id is on the call and on its result in the lead's history, so each one leads to its run, even where two calls have the same task.
- `totalUsage` over the lead's history is a third of what was spent here. The rest is in the two runs.

## Where it stops

- **It tells your program, and not whoever reads the lead.** What was seen goes where `see` sends it. It is beside the lead's stream, and not in it.
- **It sees chunks, and nothing beneath them.** What was sent over the wire is not there: see [What it cannot see](/patterns/tracing#what-it-cannot-see).
