---
"sugar-high": patch
---

Keep the text of a JSX or HTML open tag that is missing its `>` before a closing tag. `<input value={x}</div>` no longer shows an extra `<`, and the code after it is highlighted as JavaScript again.
