---
'sugar-high': patch
---

Keep highlighting correct after TypeScript generics such as `z.infer<typeof schema>`, `function <T>() {}`, and `{ <K extends string>(key: K): void }`. They were read as JSX tags, so the code after them could lose its colors.
