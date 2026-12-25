---
"sugar-high": patch
---

Fix JavaScript and TypeScript highlighting so `/` after an indexed expression, array literal, postfix `++` or `--`, non-null `!`, or a value followed by a comment is division when it is on the same line. Chained divisions and trailing comments keep their own tokens.
