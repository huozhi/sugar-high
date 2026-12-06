---
"sugar-high": patch
---

Close raw, multiline, and verbatim strings at their delimiters, so code after them is no longer highlighted as a string. This covers Go raw strings, Kotlin, Python, Java, Swift, GraphQL, and TOML triple-quoted strings, C# verbatim and raw strings, Rust and C++ raw strings, and single quotes without backslash escapes in shell, SQL, PowerShell, and TOML.
