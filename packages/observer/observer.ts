// What lets you see what a provider does, with the provider left as it was.
//
// - `traced` hands everything that happens to one provider to a function of
//   yours.
// - `open`, `heard` and `inView` bring what is done inside an agent's tools,
//   such as a sub-agent's work, into the stream a reader reads.
//
// Each is a function over `@ai-patterns/conversation`'s types alone, and
// nothing is kept between calls. No provider knows that it is watched: what
// is seen is chosen where the pieces are put together.

export { traced, type Seen } from "./traced.ts";
export {
  heard,
  inView,
  isWork,
  open,
  type Say,
  type Work,
} from "./in-view.ts";
