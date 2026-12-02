---
"@ai-patterns/conversation": patch
---

`Runs` is new: the type of a table that holds what each tool does, checked against the tools themselves.

```ts
const tools = [readFileTool, listFilesTool];

const runs: Runs<typeof tools> = {
  read_file: ({ path }) => readFile(path, "utf8"),
  list_files: async ({ folder }) => (await readdir(folder)).join("\n"),
};
```

- A tool with no function does not compile, so a tool can no longer be told to the model with nothing behind it. Neither does a function that reads another tool's input, or one under a name no tool has.
- It is a type and nothing more. A tool is still plain data, and finding the function for a call and running it is still your code. "Change the loop" in the README shows the few lines that do it.
- Each tool needs `as const`, which keeps its name as well as its schema.
- `Runs<typeof tools, [signal: AbortSignal]>` gives each function a signal after its input.

Nothing that exists changed, and the loop in the README is as it was.
