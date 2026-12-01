---
order: 1
---

# The loop, from the ground up

The library says that an agent is a `for` loop you write. This page says why. It starts from what a model does, takes one step at a time, and ends on the loop in [The loop](/guide/the-loop). Nothing in the loop is a matter of taste: each line is there because of a step before it.

It is about models that write text, where some of that text may ask for a tool.

Every example here is run as a test, against the library as it is.

## A model writes a turn, and that is all

Give a model a history, and it writes one turn. Two things about that shape everything else:

- **It keeps nothing.** Once the turn is written, the model holds no trace of what it was sent or of what it wrote.
- **It does nothing.** It writes. It cannot read a file, look up the weather, or send a message.

So that this page can be run, here is a stand-in for a model. It is a provider, which is to say a function: it takes a request and gives back what the model writes.

<<< ./the-loop-from-the-ground-up.test.ts#model

## So the history is the whole state

A model that keeps nothing knows only what it is sent. Whatever it is to know has to be in the history, every time.

That is all a conversation is: the history, sent again whole, with something new at the end. It is why the history is an array that you own, and why it can be stored and read back with no help from the library. Nothing else needs to be kept, because nothing else is there.

## A tool call is the model asking

A model cannot do a thing, but it can ask for one. A tool call is a part of its turn that names a tool and says what to give it. Then the turn ends.

<<< ./the-loop-from-the-ground-up.test.ts#ask

At this point nothing has happened. The weather has not been looked up. There is a turn in the history that says what the model would like done.

## Doing it is yours

The model asked, and it is your code that does. What came of it goes into the history as a result, in a message of its own after the turn:

<<< ./the-loop-from-the-ground-up.test.ts#run

This is why a tool is plain data. What the model is told of a tool is its name, what it is for, and what it takes. The code that runs is not part of that, and is never sent.

## Then the model is asked again

The result is in the history, and the model has not seen it. A model keeps nothing, so the only way for it to learn what came of its call is to be sent the history again:

<<< ./the-loop-from-the-ground-up.test.ts#again

It is the same request as before, with a longer history. This time the model has what it needs, and it answers.

## That is the loop

The model may ask for something more instead of answering, and then it all happens again. So the steps go in a loop, which stops when a turn asks for nothing:

<<< ./the-loop-from-the-ground-up.test.ts#loop

These are the lines of [The loop](/guide/the-loop). There, `answer` also turns a tool that throws into a result the model can read.

## One message, start to finish

This is what one message from the user sets off:

```mermaid
flowchart TD
    user(["A message from the user"]) --> send["Send the whole history to the provider"]
    send --> reply["Collect the reply, and add it to the history"]
    reply --> paused{"Did the turn end with pause?"}
    paused -- Yes --> send
    paused -- No --> pending{"pendingToolCalls: is any call waiting?"}
    pending -- Yes --> run["Run each call, and make its result"]
    run --> results["Add one tool message that holds the results"]
    results --> send
    pending -- No --> ended{"Did the turn end with stop?"}
    ended -- Yes --> answer(["An answer"])
    ended -- No --> none(["Not an answer: cut off, refused or unknown"])
```

There are two ways round and two ways out:

- **Round again, with nothing run.** A turn that ended with `pause` is not finished. The history goes back as it is.
- **Round again, with results.** The turn made calls. They were run, and what came of them went into the history.
- **Out, with an answer.** No call is waiting, and the turn ended with `stop`.
- **Out, with no answer.** No call is waiting, and the turn was cut off, refused, or ended for a reason with no name.

## When it stops

A turn that asks for nothing ends the loop, and that is not the same as an answer. A turn that was cut off by a limit asks for nothing either. So one check comes after the loop:

<<< ./the-loop-from-the-ground-up.test.ts#stopped

[What a history is waiting on](/a-closer-look/pending-tool-calls) goes through every way the loop can stop.

## What a change to the loop has to keep

Everything else about a loop is a choice: how many times it may go round, whether to ask someone before a call runs, whether calls run together or one at a time, where the history is kept between requests. [Change the loop](/guide/change-the-loop) shows several.

Whatever you choose, three things stay as they are, because they come from the model and not from the loop:

1. **The model knows only what is in the history.** If it is to know a thing, the thing goes there.
2. **Only your code does anything.** A call that you do not run did not happen.
3. **The model learns what came of a call by being asked again.** A call you leave without a result is given one by the provider when the history is sent, so the model is never left waiting on it.
