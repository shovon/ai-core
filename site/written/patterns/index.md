# Patterns

A provider is a function. It takes a request and streams a reply. So a function of your own can take providers and give one back, and these pages are the usual ways of doing that.

| Page | What it makes |
|---|---|
| [An agent](/patterns/an-agent) | A model that is asked again and again, with its tool calls answered in between |
| [Around an agent](/patterns/around-an-agent) | A function of yours around an agent's model, its tools or the agent itself, to see or change what each does |
| [Sub-agents](/patterns/sub-agents) | An agent that hands work to other agents |
| [Watching a sub-agent](/patterns/watching-a-sub-agent) | An agent that hands work to others, read with that work in view |
| [A pipeline](/patterns/a-pipeline) | Several providers in a row, each asked what the one before answered |
| [A router](/patterns/a-router) | One provider chosen for each request |
| [A fallback](/patterns/a-fallback) | A second provider for when the first fails or declines |
| [Tracing](/patterns/tracing) | A provider that tells you what goes in and what comes out |

Two things are true of every one of them:

- **What it makes is a provider.** So anything made on one page can be handed to the function on another: an agent to a router, a fallback to an agent, a pipeline to a pipeline.
- **Whoever is handed one cannot tell what is inside.** `text`, `collect` and `append` read its stream as they read a model's. Code that takes a provider takes any of these.

Some of them are in the library, and the page of each shows its package's source:

| Package | What is in it | Its pages |
|---|---|---|
| [`@ai-patterns/agent`](/agent/) | The loop, and an agent made from it | [An agent](/patterns/an-agent) |
| [`@ai-patterns/observer`](/observer/) | `traced`, and `open`, `heard` and `inView` | [Tracing](/patterns/tracing), [Watching a sub-agent](/patterns/watching-a-sub-agent) |
| [`@ai-patterns/fallback`](/fallback/) | `fallback` and `unlessRefused` | [A fallback](/patterns/a-fallback) |

The rest are not. Each is a few lines, shown whole, for you to copy and change. So is what the packages hold: a page is there to teach how one works, and the package is for once you know. Every example is run as a test, against the library as it is.

## What they share

- **A request's `signal` is handed on.** Cancel it and whatever is running inside stops. Leaving a `for await` early stops it too.
- **A stream is read with `append`, onto the history you hold.** An agent's stream may begin with tool results that belong in a tool message already there, and `append` puts them in it. A reply collected by itself and then spread onto the history would begin a second tool message.
- **What a request's other fields mean is for the function's author to say.** A model does what `system`, `tools` and `shape` ask. Something made from models has instructions and tools of its own, and may replace the request's, add to them or pass them on. Each page says what its example does.
- **What happens inside is as open as you make it.** An agent's stream holds its own turns and its own tools' results. What a provider it called did is not in it, unless you put it there. [Tracing](/patterns/tracing) is how to watch from outside.

## The models on these pages

No example needs a key. A stand-in takes the place of each model. It is a provider like any other, and what it says is decided by a function:

<<< ./stand-ins.ts#stand-ins

`Model` is the type every page uses for a provider of any kind.
