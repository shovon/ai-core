// What brings the work done inside an agent's tools into view: an agent made
// behind a closure, something to hear a provider with, and a way for a reader
// to ask to see. It needs two types of `@ai-patterns/conversation`, and
// nothing of `@ai-patterns/agent`. The site's page "Watching a sub-agent"
// shows each part of this file, for a reader to copy and change.

// #region work
import type { Part, Takes } from "@ai-patterns/conversation";

/** Something done inside one of an agent's tools, and by whom. */
export type Work = { type: "work"; by: string; part: Part };

export const isWork = (part: Part): part is Work => part.type === "work";

/** A way to say, from inside a tool, what is being done there. */
export type Say = (work: Work) => void;
// #endregion work

// #region open
/** What a reader adds to a request, to be told what is done inside. */
type Hearing = { hear?: Say };

/**
 * The provider that `make` gives. Its stream is what that provider's is, and
 * no more. Where the request asks to hear, what is said through `say` goes to
 * whoever asked. Where it does not, what is said goes nowhere.
 */
export const open =
  <R, Out extends Part>(
    make: (say: Say) => Takes<R, Out>,
  ): Takes<R & Hearing, Out> =>
  async function* ({ hear, ...request }) {
    yield* make(hear ?? (() => {}))(request as R);
  };
// #endregion open

// #region in-view
/**
 * For a reader that wants to see: `provider`, with what is done inside it put
 * into its stream, as it is done. It asks `provider` to be heard, and reads
 * the two together.
 */
export const inView =
  <R extends { signal?: AbortSignal }, Out extends Part>(
    provider: Takes<R & Hearing, Out>,
  ): Takes<R, Out | Work> =>
  async function* (request) {
    const said: Work[] = [];
    let wake = () => {};
    const hear: Say = (work) => {
      said.push(work);
      wake();
    };
    // The request's own signal, or the reader leaving: whichever comes first.
    const leaving = new AbortController();
    const signal = request.signal
      ? AbortSignal.any([request.signal, leaving.signal])
      : leaving.signal;
    const asked = provider({ ...request, signal, hear });
    const stream = asked[Symbol.asyncIterator]();
    let over = false;
    try {
      let next = stream.next();
      for (;;) {
        yield* said.splice(0);
        const spoken = new Promise<undefined>((resolve) => {
          wake = () => resolve(undefined);
        });
        // Whichever comes first: the provider's next chunk, or something said.
        const step = await Promise.race([next, spoken]);
        if (step === undefined) continue;
        yield* said.splice(0);
        if (step.done) return;
        yield step.value;
        next = stream.next();
      }
    } catch (error) {
      // What was said before a failure comes out before it.
      over = true;
      yield* said.splice(0);
      throw error;
    } finally {
      if (!over) {
        // The reader left, or the run ended. What is still running is told
        // to stop, and is not waited for.
        leaving.abort(new Error("the reader left"));
        void Promise.resolve(stream.return?.(undefined)).catch(() => {});
      }
    }
  };
// #endregion in-view

// #region heard
/**
 * `provider`, heard: whatever it does when it is asked is said, as work done
 * by `who`. It is asked and read as it was, so what is given it cannot tell.
 * What is done inside `provider` is said too, so the path is kept.
 */
export const heard =
  <R extends { signal?: AbortSignal }, Out extends Part>(
    who: (request: R) => string,
    provider: Takes<R, Out>,
    say: Say,
  ): Takes<R, Out> =>
  async function* (request) {
    const by = who(request);
    for await (const chunk of inView(provider)(request)) {
      say({ type: "work", by, part: chunk });
      if (!isWork(chunk)) yield chunk as Out;
    }
  };
// #endregion heard
