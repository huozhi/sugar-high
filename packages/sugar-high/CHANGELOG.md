# sugar-high

## 2.9.2

### Patch Changes

- 8650756: Keep block comments that start with `/*/`, such as banners, open until their real end. JavaScript with doc comments also highlights faster.
- 0c0673b: Highlight PHP attributes such as `#[Route('/')]` as code instead of comments.
- 8132917: Keep a quote that does not close on its line, such as the one in `don't`, from coloring the following lines of a diff as a string.
- cb507c3: Highlight hyphenated TOML keys such as `default-features`, table names, and dates as a single token.
- 607a8ec: Keep digit separators inside C and C++ numbers, such as `10'000`, so they no longer open a string that swallows the following lines.
- 4dac8ea: Stop coloring the word after a standalone dot as a property, such as the second `git` in `git add .` followed by `git commit`, or `$name` in PHP concatenation.
- 221e0ac: Keep multi-line strings in TOML intact, so quotes inside them no longer split them or affect the code after them.
- 8098432: Keep combining marks with their letter outside JavaScript, so words in Hindi, Thai, or vocalized Arabic are one token instead of alternating between two colors.
- dc3f8a9: Keep `#` inside a word out of Shell, Dockerfile, and YAML comments, such as `${path##*/}` and `https://example.com/#top`, so the rest of the line keeps its highlighting.
- 9e73911: Keep a quote in a Rust char literal such as `'"'` from coloring the code after it as a string.
- 66558d1: Make the default bundle about 6% smaller. Highlighting stays the same.
- 397ff2c: Highlight decimals without a leading zero as numbers, such as `.5rem` in CSS or `vec3(.5)` in GLSL. Their digits were colored as properties.
- 90bdf52: Keep Java text blocks, Swift multiline strings, and GraphQL block strings intact, so quotes inside them no longer split them or affect the code after them.
- c50a748: Keep C and C++ numbers such as `1.f`, `1.e5`, and `0x1.Fp3` in one token. The part after the dot was colored as a property.

## 2.9.1

### Patch Changes

- 25ecb0c: Highlight JavaScript, TypeScript, and JSX about 1.5x faster, and make the root bundle about 0.4 KiB smaller. Keep both slashes in malformed HTML tags such as `<a//>`.

## 2.9.0

### Minor Changes

- 108e5a6: Add `sugar-high/themes`, the theme data that was only available from the React package. `ansi()` also accepts hex colors, so a theme palette can color terminal output: `ansi(parsed, { colors: taffy.dark })`.
- 58352de: Add `sugar-high/ansi` to color parsed code for terminals. It has no dependencies, includes no languages, and shows control characters in the source instead of sending them to the terminal.

### Patch Changes

- dad36cc: Highlight `<script>` and `<style>` contents in HTML, Vue, and Svelte before their closing tag arrives, so streamed code no longer changes color when the block closes.
- 6acd27b: Limit `ansi()` colors to foreground codes so bold and background styles cannot carry over to subsequent terminal output.
- 2a01e6d: Stop coloring JavaScript and TypeScript object keys, fields, and parameters as keywords when they share a keyword's name, such as `type` in `{ type: 'module' }`.
- eeacedd: Keep highlighting correct after TypeScript generics such as `z.infer<typeof schema>`, `function <T>() {}`, and `{ <K extends string>(key: K): void }`. They were read as JSX tags, so the code after them could lose its colors.

## 2.8.2

### Patch Changes

- 9e4a377: Highlight hyphenated YAML keys such as `runs-on` as a single property.
- b977173: Fix TS7016 when importing the Vue and Svelte presets in strict TypeScript projects.
- 41d718b: Keep Python triple-quoted strings intact so embedded quotes no longer affect highlighting on the next line.
- 176ca32: Recognize regex literals after `return` and `export default` in JavaScript and TypeScript so quotes in the pattern no longer break highlighting on later lines.
- 3b972aa: Speed up highlighting in C-like languages, JSON, PHP, HCL, SQL, CSS, Zig, PowerShell, and Lua by checking comment delimiters without concatenating characters.
- 756d454: Keep the text of a JSX or HTML open tag that is missing its `>` before a closing tag. `<input value={x}</div>` no longer shows an extra `<`, and the code after it is highlighted as JavaScript again.
- 264664d: Keep `$#` and `${#name}` from starting comments in shell scripts.
- fa2bb0f: Fix JavaScript and TypeScript highlighting so `/` after an indexed expression, array literal, postfix `++` or `--`, non-null `!`, or a value followed by a comment is division when it is on the same line. Chained divisions and trailing comments keep their own tokens.
- f9cc121: Highlight the first declaration after a nested rule in CSS and SCSS.
- 8ef6730: Keep headings, lists, and block quotes from styling code inside Markdown fences, and highlight list markers nested four or more spaces deep.
- 8d93299: Fix TypeScript errors when passing the JavaScript and HTML presets to `parse` and pass each comment's start offset to `onCommentEnd` in the JavaScript tokenizer.

## 2.8.1

### Patch Changes

- f7090e7: Preserve emoji and supplementary letters when highlighted HTML is encoded as UTF-8.
- c3c0ca0: Keep URLs in JSX text from swallowing closing tags and disrupting highlighting in the JavaScript and TypeScript presets.
- f7d95cc: Speed up HTML rendering with custom token classes when no display hooks are provided.
- 8a01a5f: Keep language configurations out of bundles that only use lang() from sugar-high/lang.

## 2.8.0

### Minor Changes

- d3b9bbf: Add built-in Elixir syntax highlighting (`elixir`, `.ex`, `.exs`).

### Patch Changes

- 4f92659: Close Go raw strings, Kotlin raw strings, and C# verbatim and raw strings at their delimiters, so code after them is no longer highlighted as a string.

## 2.7.1

### Patch Changes

- 86c0a4b: Avoid repeatedly scanning the rest of a JavaScript comparison list for TypeScript type arguments.
- 0d656d3: Keep JavaScript highlighting after an element used as an unbraced attribute value (`icon=<Icon />`) and recognize regex literals inside JSX expression containers.
- 4b3e771: Keep JavaScript highlighting after a `<` comparison followed by a template literal that contains `>`, and after JSX text that starts with `(` before an arrow function in the same element.

## 2.7.0

### Minor Changes

- e422f8d: Highlight keys before `=` or `:` as properties in TOML, YAML, and HCL, and Terraform block types such as `resource` and `variable` as keywords. The core `quotedKeys` option is replaced by `keys: ':' | '='`, which marks the bare word or quoted string before that separator as a property.
- 3c2e688: Remove the `onQuote` and `templateStrings` core options. Presets that need custom words, such as Rust lifetimes and char literals or YAML apostrophes in plain scalars, now provide a sticky `word` pattern instead. Rust escaped char literals such as `'\''` are now kept together, and YAML words such as `don't` are one token.

### Patch Changes

- f1655db: Highlight angle-bracket header names in C and C++ `#include` directives as strings.
- b03f3c5: Tokenize CSS hyphenated names such as `font-size`, `--color`, and `-webkit-box` while lexing instead of rejoining them afterwards, making CSS highlighting faster and smaller. Class names that start with a hyphen, such as `.-mx-1`, are now highlighted like other class names.
- 7412187: Tokenize `..`, `..=`, and `...` as a single operator, so range and spread operators render as one sign span.
- 0a65980: Keep identifiers after `..` operators, such as Lua concatenation and Rust or Kotlin ranges, from being highlighted as properties.

## 2.6.4

### Patch Changes

- a19ced0: Speed up tokenization with character-code checks and batched text scanning while preserving tokens and highlighted HTML.

## 2.6.3

### Patch Changes

- 1adb6ca: Speed up JavaScript and TypeScript highlighting while preserving token and HTML output.
- d22460c: Render ordinary highlights directly from tokens while preserving existing HTML, themes, annotations, and display hooks.
- 34eb4dd: Reduce allocations in JavaScript tokenization and HTML rendering while preserving token and markup output.

## 2.6.2

### Patch Changes

- a81ea55: Treat CRLF line endings like LF, so Windows sources no longer render an empty line after every line or lose JSX, CSS property, and Markdown highlighting.
- dea164c: Highlight Rust line, doc, and block comments as comments instead of operators and identifiers.
- fb0a8f0: Keep apostrophes inside YAML plain scalars, such as `don't` or `users'`, from opening a string that swallows the following lines.

## 2.6.1

### Patch Changes

- 216c7c9: Fix nested braces in JavaScript template literal interpolations.
- 98d4b43: Keep TypeScript generic expressions and component type arguments in JavaScript mode inside JSX.
- 719426e: Restore parent JSX state after nested elements and fragments close.

## 2.6.0

### Minor Changes

- 47610a5: Add a GLSL language preset with shader stage extension aliases and built-in GLSL type highlighting.

## 2.5.2

### Patch Changes

- 660cb97: Highlight embedded HTML, Vue, and Svelte style blocks with the same CSS rules as standalone CSS, so hex colors and at-rule keywords keep their colors.

## 2.5.1

### Patch Changes

- 5cfb676: Keep CSS and embedded HTML tokenization linear on large inputs: large stylesheets no longer slow down quadratically, and large HTML, Vue, and Svelte sources no longer overflow the call stack.

## 2.5.0

### Minor Changes

- f33feeb: Highlight JavaScript and CSS embedded inside HTML, Vue, and Svelte `<script>` and `<style>` blocks.

## 2.4.1

### Patch Changes

- f0cd617: Fix JavaScript identifier classification for dollar signs, underscores, and Unicode names.
- cb88c76: Fix escaped string, template, and regex delimiters by consuming backslash pairs.
- 9ae31c7: Keep nested object literals and callback bodies inside JSX child expressions highlighted as JavaScript.

## 2.4.0

### Minor Changes

- a63d7ed: Add opt-in WebGPU syntax highlighting through `sugar-high/gpu` and client-side `Code` and `Editor` components from `@sugar-high/react/gpu`. The experimental `gpu-lexer` integration is an optional peer dependency accepting version 0.0.2 and newer, and is installed separately.

## 2.3.1

### Patch Changes

- 2c473a2: Classify JSX boolean props as properties and preserve numeric types in prop expressions.
- a3e6b2f: Keep decimal numbers together when highlighting JSON and other core languages.

## 2.3.0

### Minor Changes

- e04c8ba: Add built-in Zig and Lua syntax highlighting.

### Patch Changes

- f536136: Highlight Markdown syntax delimiters while keeping prose and fenced code contents neutral.
- d769a01: Keep multi-line comments highlighted until their closing delimiter in C-like languages.

## 2.2.2

### Patch Changes

- 56b1813: Reduce the default bundle size by keeping language aliases and extension metadata out of the
  canonical highlighting path.

## 2.2.1

### Patch Changes

- 30ff8e5: Speed up HTML rendering by serializing parsed lines directly without allocating an intermediate
  generated syntax tree.

## 2.2.0

### Minor Changes

- cccf12a: Add built-in Ruby and plaintext language configurations.

## 2.1.0

### Minor Changes

- 8236314: Expose individual language configurations from `sugar-high/lang/<language>` for smaller custom highlighter bundles.

## 2.0.3

### Patch Changes

- da621df: Prevent the CSS tokenizer from crashing on input that ends with hyphens.

## 2.0.2

### Patch Changes

- 3985855: Keep hyphenated CSS names in a single syntax token

## 2.0.1

### Patch Changes

- 01dee18: Classify CSS declaration names as property tokens.

## 2.0.0

### Major Changes

- 70ddc26: Release Sugar High v2 with canonical multi-language highlighting, a composable core, typed generated nodes, granular token and line styling, first-party React components, Remark integration, themes, and updated documentation.

  The default `highlight()` API stays focused on common highlighting, while `sugar-high/core` provides `parse()`, `generate()`, and `render()` for advanced composition. Language aliases are normalized through `sugar-high/lang`, and related dialects share canonical implementations.
