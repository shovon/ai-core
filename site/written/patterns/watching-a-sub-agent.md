# Watching a sub-agent

An agent that is a tool of another agent is out of sight. The lead's history holds what the [sub-agent](/patterns/sub-agents) answered, and nothing of the steps it took or what they cost.

This page brings that work into view, and changes no agent to do it:

- **No agent knows it is watched.** What is heard is chosen where the agents are put together, and not inside any of them.
- **An agent is still a provider.** It is asked with a request and read as a stream, and its stream is its own. A reader that wants to see more asks.
- **Nothing is printed.** What is seen comes out as parts of a stream, for the reader to show, keep or drop.

It rests on one habit: an agent is given what it hands work to.

What does it is `open`, `heard` and `inView`, in `@ai-patterns/observer`. This page shows that package's source. Use them from there, or copy one from here and change it.

```sh
npm install @ai-patterns/conversation @ai-patterns/observer
```

[Observer](/observer/) is the package's own pages, and [What each decides](/observer/what-each-decides) lists every rule the three have.

## The agents

A researcher, and a lead that hands tasks to it. The lead takes its researcher as an argument. Neither holds a line about being watched:

<<< ./watching-a-sub-agent.test.ts#agents

## What is said, and where it goes

Something done inside a tool is a part of its own kind. It holds who did it, and one chunk of what they did:

<<< ../../../packages/observer/in-view.ts#work

An agent that can be heard is made inside `open`, behind a closure that holds `say`:

<<< ../../../packages/observer/in-view.ts#open

- Its stream is the agent's own, whether or not anybody is listening.
- What is said goes to whoever asked to hear, by a field on the request. Where nobody asked, it goes nowhere.
- `make` is called for each request, so nothing is kept from one to the next.

`heard` goes around a provider, and says whatever that provider does. What it gives back cannot be told from what it was given:

<<< ../../../packages/observer/in-view.ts#heard

## Put together

One line says what is to be heard. It is the only line on this page, outside the reader, that knows of any of this:

<<< ./watching-a-sub-agent.test.ts#together

- `named` is given each request, so a run is named by what it was asked. Two researchers at work at once are told apart by it.
- To have nothing heard, put the same two together with no `heard`: `leadWith(researcher)`.

## Read as ever

A reader that asks for nothing reads the lead as it reads any agent, and folds every chunk:

<<< ./watching-a-sub-agent.test.ts#as-ever

So the lead can be handed to anything that takes a provider: `text`, `collect`, a pipeline, another agent.

## Read in view

A reader that wants to see asks with `inView`. What was done for the lead then comes with the lead's own chunks, as it is done:

<<< ./watching-a-sub-agent.test.ts#in-view

- **The reader keeps the two apart.** What was done for a call is looked at, and is not folded onto the history. That is the one thing a reader in view has to do, and it is theirs to get right: they asked.
- **The compiler helps where it can.** A history typed for a provider, such as `readonly AnthropicMessage[]`, does not take a part of this kind. One typed for any parts at all does, and is refused later, when it is sent.
- **The lead's model is told nothing more.** Its history is the same either way.

This is `inView`. It asks the provider to be heard, and reads the two together:

<<< ../../../packages/observer/in-view.ts#in-view

- What was said before a failure comes out before the failure does.
- A reader that leaves early is not kept waiting. What is running inside is told to stop, by a signal on the request, and stops if it listens to it.

## Keep what it did

What a sub-agent did folds onto a history as any stream does. Give each run a history of its own, and it can be stored, shown later, or counted:

<<< ./watching-a-sub-agent.test.ts#keep

`totalUsage` over the lead's history is a third of what was spent here. The rest is in the two runs.

## Deeper

An agent in view can be handed to another as the one it gives work to. What was done inside it is said in turn, so the reader has the path:

<<< ./watching-a-sub-agent.test.ts#deeper

## Where it stops

- **Two runs asked the same thing share a name.** Their pieces come mixed, and cannot be told apart. A request has nothing that differs from one call to the next.
- **It hears agents, and not the inside of a plain tool.** How long a lookup took, the error it threw, and what a model was sent are each seen by going around the tool or the model: [Around an agent](/patterns/around-an-agent).
- **It rests on a field of the request.** `agent` passes on what it does not read, and a provider reads the fields it knows. One that refuses a field it does not know would refuse this.
- **A slow reader is not waited for.** What is said gathers while nobody reads.
- **What is said after the agent has ended goes nowhere.**
- **It sees chunks, and nothing beneath them.** What was sent over the wire is not there: see [What it cannot see](/patterns/tracing#what-it-cannot-see).
