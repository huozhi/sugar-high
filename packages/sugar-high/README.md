# Sugar High

[![version][npm-version-badge]][npm]
[![downloads][npm-downloads-badge]][npm]

Tiny syntax highlighter for the web and the terminal. It turns code into HTML or terminal colors,
runs in browsers and on servers, and has no dependencies.

![Sugar High preview](https://raw.githubusercontent.com/huozhi/sugar-high/main/apps/site/app/opengraph-image.png)

## Install

```sh
npm install sugar-high
```

For React, use [`@sugar-high/react`](https://github.com/huozhi/sugar-high/tree/main/packages/react#readme).
In a shadcn/ui project, you can add a [finished component](https://github.com/huozhi/sugar-high/tree/main/packages/react#install-with-shadcn),
such as a code block, streaming code, a diff, or terminal output.

## Agent skill

Install Sugar High guidance for an AI coding agent with the Skills CLI:

```sh
npx skills add huozhi/sugar-high --skill sugar-high
```

## Highlight code

```js
import { highlight } from 'sugar-high'

const html = highlight('const ready = true')
```

JavaScript, including JSX, is the default. Pass a canonical name for another built-in language:

```js
highlight('print("hi")', { lang: 'python' })
highlight('{"ready": true}', { lang: 'json' })
highlight('+ added', { lang: 'diff' })
```

The `lang` option is typed and accepts canonical names only.

## Advanced: normalize extensions and aliases

You do not need `lang()` when the language is already known. Use it only when input comes from a
filename extension, Markdown fence, or another integration. It converts aliases to the canonical
name expected by `highlight`:

```js
import { lang } from 'sugar-high/lang'

lang('py')    // 'python'
lang('bash')  // 'shell'
lang('jsonc') // 'json'
lang('.yml')  // 'yaml'
```

If you already have a canonical name, pass it directly—`lang()` is not required.

See [the API reference](../../docs/API.md#lang-mapping) for the complete mapping and normalization
behavior.

## Built-in languages

`javascript`, `typescript`, `css`, `python`, `c`, `go`, `glsl`, `java`, `rust`, `json`, `diff`, `shell`,
`cpp`, `csharp`, `sql`, `html`, `vue`, `svelte`, `yaml`, `markdown`, `plaintext`, `ruby`, `kotlin`, `swift`, `php`,
`toml`, `powershell`, `dockerfile`, `graphql`, `hcl`, `zig`, `lua`, and `elixir`.

Related dialects share one implementation: JavaScript includes JSX, TypeScript includes TSX, JSON
includes JSONC comments, Shell includes sh/Bash/Zsh, HTML currently provides the base highlighting
for Vue and Svelte, and HCL includes Terraform.

## Composable core

Use `sugar-high/core` to separate configurable syntax parsing from HTML rendering. It does not
include the built-in language registry:

```js
import { parse, render } from 'sugar-high/core'

const parsed = parse('select * from users', {
  keywords: new Set(['select', 'from', 'where']),
})

const html = render(parsed, {
  cx: { keyword: 'font-bold' },
})
```

If bundle size matters and you only need a few built-in languages, import their configurations
directly instead of loading the complete registry from `sugar-high` or `sugar-high/lang`:

```js
import { parse, render } from 'sugar-high/core'
import * as css from 'sugar-high/lang/css'
import * as python from 'sugar-high/lang/python'

const languages = { css, python }

const highlight = (code, language) =>
  render(parse(code, languages[language]))
```

Use the default `sugar-high` export when you want built-in languages and one-step `highlight()`.

For project-specific GLSL types, copy the built-in configuration before extending its type set:

```js
import { parse, render } from 'sugar-high/core'
import * as glsl from 'sugar-high/lang/glsl'

const shader = {
  ...glsl,
  typeKeywords: new Set([...glsl.typeKeywords, 'myVector']),
}

render(parse('myVector color;', shader))
```

## Terminal output

`sugar-high/ansi` colors parsed code for a terminal. It has no dependencies and adds only the
languages you import:

```js
import { ansi } from 'sugar-high/ansi'
import { parse } from 'sugar-high/core'
import * as typescript from 'sugar-high/lang/typescript'

console.log(ansi(parse('const ready = true', typescript)))
```

Colors come from the terminal's own palette, so they fit dark and light terminals. Control characters
in the source are shown as symbols, so untrusted code cannot clear the screen or move the cursor.

To use a theme instead, pass one of its palettes as `colors`:

```js
import { taffy } from 'sugar-high/themes'

ansi(parsed, { colors: taffy.dark })
```

A terminal does not report whether its background is dark or light, so let people choose the palette.
Themes need 24-bit color; keep the default colors when `process.stdout.getColorDepth()` is below 24.

## Customize tokens

Use `cx` for a class map. It works well with utility CSS, CSS Modules, and global styles while
preserving Sugar High's semantic token classes.

```js
highlight(source, {
  lang: 'typescript',
  cx: {
    keyword: 'font-bold',
    comment: 'italic opacity-60',
  },
})
```

Use `mark(token)` for conditional classes, inline styles, or custom attributes. It mutates the
token and returns nothing:

```js
highlight(source, {
  mark(token) {
    if (token.type === 'comment' && token.value.includes('TODO')) {
      token.className += ' text-orange-500'
      token.properties['data-todo'] = true
    }
  },
})
```

`cx` runs before `mark`, so `mark` receives the composed class name.

## Highlight lines

Use `markLine` to customize generated lines. Its index is zero-based:

```js
highlight(source, {
  markLine(line) {
    if (line.index === 1) {
      line.className += ' sh__line--highlighted'
    }
  },
})
```

Style the class with CSS. The React package also provides the one-based
`highlightLines={[1, [4, 7]]}` prop, while the Remark plugin reads ranges from fence metadata such
as `{2,5-7}`.

## Built-in themes

Import a palette from `sugar-high/themes` to style highlighted HTML without React.
For example, apply Taffy's dark colors to a single code block:

```js
import { highlight } from 'sugar-high'
import { taffy } from 'sugar-high/themes'

const pre = document.querySelector('pre')
const { background, foreground, ...tokens } = taffy.dark

pre.style.backgroundColor = background
pre.style.color = foreground
for (const [type, color] of Object.entries(tokens)) {
  pre.style.setProperty(`--sh-${type}`, color)
}
pre.querySelector('code').innerHTML = highlight('const answer = 42')
```

- Choose `.light` or `.dark` on `taffy`, `vercel`, `vscode`, `oneDarkPro`, `monokai`, `minimal`,
  `gruvbox`, or `tokyoNight`.
- Use `nordLight` and `softMinimal` directly. Each exports a single palette.

You can pass the same palette to [`ansi()`](#terminal-output) for terminal output.

## Styling

Each line uses `.sh__line`. Token colors use CSS custom properties, so a theme can be embedded in
your own stylesheet or scoped to any ancestor:

```css
.code {
  --sh-class: #8d85ff;
  --sh-identifier: #354150;
  --sh-sign: #8996a3;
  --sh-property: #4e8fdf;
  --sh-entity: #665ac7;
  --sh-jsxliterals: #bf7db6;
  --sh-string: #00a99a;
  --sh-keyword: #f47067;
  --sh-comment: #a19595;
}
```

Lines can be styled or numbered with ordinary CSS:

```css
pre code {
  counter-reset: line;
}

.sh__line {
  display: block;
}

.sh__line::before {
  counter-increment: line;
  content: counter(line);
  margin-right: 1.5rem;
  color: #a4a4a4;
}

.sh__line:nth-child(5),
.sh__line--highlighted {
  background: #fff8c5;
}
```

## React

[`@sugar-high/react`](https://sugar-high.vercel.app/react) provides a highlighted `<Code />` block
and textarea-overlay `<Editor />` as separate composable exports.

```tsx
import { Code, Editor } from '@sugar-high/react'

<Editor lang="typescript" value={source} onChange={setSource} />
<Code lang="typescript" lineNumbers>{source}</Code>
```

## Remark

[`@sugar-high/remark`](https://sugar-high.vercel.app/remark) highlights fenced code blocks while
processing Markdown. Fence aliases are normalized through the same `lang()` mapping.

## API

See [`docs/API.md`](https://github.com/huozhi/sugar-high/blob/main/docs/API.md) for package exports, the full language mapping, highlighting
options, and lower-level functions. Upgrading from v1? Read the
[v2 migration guide](https://github.com/huozhi/sugar-high/blob/main/docs/MIGRATION.md).

## Benchmarks

Sugar High, PrismJS, highlight.js, and gpu-lexer highlighting the same generated TypeScript files:

<!-- benchmark:start -->
Measured 2027-01-01 with Chrome 151, darwin arm64, Apple M4.

| TypeScript | Sugar High 2.9.2 | PrismJS 1.30.0 | highlight.js 11.12.0 | gpu-lexer 0.0.7 |
| --- | ---: | ---: | ---: | ---: |
| Minified (KiB) | 10.84 | 14.58 | 29.49 | 68.96 |
| Gzip (KiB) | 5.15 | 5.57 | 11.28 | 30.81 |
| Gzip with JSX (KiB) | 5.15 | 7.17 | 11.80 | 30.81 |
| Gzip with 14 languages (KiB) | 8.70 | 17.35 | 24.29 | 30.81 |
| Gzip with 28 languages (KiB) | 11.67 | 28.44 | 41.70 | 30.81 |
| 11 KiB | 0.31 | 1.01 | 1.65 | 1.22 |
| 100 KiB | 3.32 | 10.25 | 18.13 | 8.02 |
| 500 KiB | 25.50 | 73.40 | 90.17 | 37.39 |

Median milliseconds per file; lower is better. 5 timed samples after warmup.
Sizes are browser bundles, minified with Bun; gzip uses level 9. Theme CSS is excluded. The first two
rows are TypeScript only. Sugar High always includes JSX; the JSX row adds the grammars the other
libraries need for it. The last two size rows cover the 14 most common languages, including JSX, and
all 28 languages that the first three libraries share. gpu-lexer has one model for every language,
so its size stays the same.
The complete Sugar High package has 32 languages and is 11.91 KiB with gzip.
Loading and initialization are excluded. Each library highlights the same generated TypeScript
into HTML in Chrome, where gpu-lexer needs WebGPU. Grammars and HTML output differ; this is not a
measure of highlighting quality or page rendering speed. Results vary by machine and workload.
<!-- benchmark:end -->

Run `pnpm --filter sugar-high benchmark:large --write` to refresh this table and the
[website comparison](https://sugar-high.vercel.app/#benchmarks) from the same measurement.
See [benchmark methodology and options](https://github.com/huozhi/sugar-high/blob/main/docs/BENCHMARK.md).

### Small parser, just enough context

Regex matches can misclassify tokens without context. Sugar High's small parser tracks
“loose context” for highlighting—far lighter than an abstract syntax tree (AST). This
helps keep tokens in context while balancing correctness, bundle size, and speed.

## License

MIT

<!-- Definitions -->

[npm-version-badge]: https://img.shields.io/npm/v/sugar-high?style=flat&colorA=000000&colorB=000000
[npm-downloads-badge]: https://img.shields.io/npm/dt/sugar-high.svg?style=flat&colorA=000000&colorB=000000

[npm]: https://www.npmjs.com/package/sugar-high
