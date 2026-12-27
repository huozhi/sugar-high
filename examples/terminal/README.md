# Terminal examples

Three small tools built with [`sugar-high/ansi`](../../docs/API.md). Each is one short file to copy and change.

<img src="demo.gif" width="724" alt="An AI answer appearing with colored code, then an error pointing at a line of code, then a colored git diff">

Play the demo from the repository:

```sh
pnpm install
cd examples/terminal
pnpm demo
```

## Color an AI answer as it arrives

```sh
your-ai-cli "write a debounce function" | node stream.js
```

[`stream.js`](stream.js) prints each line once it is complete, so nothing flickers. Code blocks use the
colors of their own language. Headings, bold text, inline code, and lists are the only other Markdown it styles.

## Point at a problem in a file

```sh
node frame.js samples/cart.ts:5:10-28 "Expected a number, got a string"
```

[`frame.js`](frame.js) also exports `codeFrame()` for linters, compilers, and test runners.

## Color a diff

```sh
git diff | node diff.js
```

[`diff.js`](diff.js) keeps the code's own colors on the red and green lines. Add `--light` in a light terminal.

To use it for every `git diff` and `git show`, set it as their pager with the full path to your copy:

```sh
git config --global pager.diff "node ~/path/to/diff.js | less -RF"
git config --global pager.show "node ~/path/to/diff.js | less -RF"
```

Undo it with `git config --global --unset pager.diff`, and the same for `pager.show`.

## Use them in your project

Run `npm install sugar-high`, then copy the file you need together with [`shared.js`](shared.js).
They are ES modules and always print colors, so skip them when the output is not a terminal or
`NO_COLOR` is set.
