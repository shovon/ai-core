# A router

A router chooses one provider for each request, and hands the request to it.

<<< ./a-router.test.ts#router

The request goes to the chosen provider as it is, and its stream comes back as it is. `pick` is your code.

## Choose by a rule

<<< ./a-router.test.ts#rule

## Choose by asking a model

`pick` may take its time, so it can ask a model first:

<<< ./a-router.test.ts#model

- The sorter is run to its end before anything is shown.
- Hand it the request's `signal`, so that cancelling stops it too.
- Have something to fall back to when it says a word you did not expect.
