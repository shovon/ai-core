---
"@ai-patterns/conversation": patch
---

The README's loop now reads its answer from every turn the answer was written in. No code has changed.

- The ending of "The loop" printed the text of the last turn alone. Where a turn had paused on the way, the words before the pause were left out.
- It now reads every turn of the model's since the last message that was not its own: the last turn, and the paused turns it carried on from. `text` already read a stream that way.
