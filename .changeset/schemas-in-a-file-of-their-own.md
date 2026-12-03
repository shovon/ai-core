---
"@ai-patterns/conversation": patch
---

The schema and JSON functions are now in a file of their own inside the package. Nothing that is exported has changed, and everything is still imported from `@ai-patterns/conversation`.

- `Infer`, `parse`, `isSchemaError`, `fitSchema` and `partial` use no message, part or provider, so they moved out of the file that is about a conversation.
- What is published is now four files in `dist/`, where it was two.
