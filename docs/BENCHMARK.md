# Benchmarks

Run benchmarks from the repository root.

## Bundle size and common highlighting

```sh
pnpm --filter sugar-high benchmark
```

This reports the minified, gzip, and Brotli sizes of the main entry points and measures the common
small-input highlighting path.

## Comparing versions

```sh
cd packages/sugar-high
node scripts/benchmark.mjs --markdown --base origin/main
node scripts/benchmark.mjs --markdown --perf --base npm:sugar-high@latest
```

`--base` takes a git ref or a published `npm:` package and prints a Markdown size comparison.
`--perf` adds `highlight()` throughput per language. Both versions run in alternating rounds, and
the fastest round of each is reported. Changes under 5% are treated as noise.

Pull requests get the git-ref size comparison as a comment. The release PR gets the npm comparison
with `--perf`, which shows the combined effect of every pending change against the latest release.

## Large-file comparison

```sh
pnpm --filter sugar-high benchmark:large
```

The benchmark installs pinned PrismJS, highlight.js, and gpu-lexer versions into a temporary directory
and removes the directory when it finishes. These comparison libraries are not workspace dependencies.

It generates deterministic TypeScript inputs and first times every library in Chrome, because gpu-lexer
needs WebGPU. This part uses `agent-browser` (on `PATH`, or set `AGENT_BROWSER_BIN`). It then measures the
libraries that also run in Node and reports:

- complete highlight-to-HTML time in Chrome and in Node, and throughput in Node
- sample range across timed runs
- approximate retained heap, including returned HTML
- HTML-to-source size expansion
- separate Sugar High parse and render timings

The default input sizes are 10, 100, and 500 KiB. Customize the run with environment variables:

```sh
BENCH_SIZES_KIB=100,1000 BENCH_TARGET_MIB=8 BENCH_RUNS=5 pnpm --filter sugar-high benchmark:large
```

- `BENCH_SIZES_KIB`: comma-separated target input sizes
- `BENCH_TARGET_MIB`: approximate amount processed by each timed run
- `BENCH_RUNS`: number of timed samples; the median is reported
- `BENCH_ITERATIONS`: fixed iterations per sample, overriding `BENCH_TARGET_MIB`

Pass `--json` directly to the script for machine-readable results:

```sh
node packages/sugar-high/scripts/benchmark-large.mjs --json
```

The libraries use different grammars and emit different HTML. Treat the results as a comparison of
public API cost, not exact feature equivalence.

## Publish a local result

```sh
pnpm --filter sugar-high benchmark:large --write
```

This runs the same suite, saves the raw results and environment metadata to
`docs/benchmark-results.json`, and refreshes the generated table in `packages/sugar-high/README.md`.
The homepage imports that JSON snapshot on the server and displays the 100 KiB Chrome timing, so both
surfaces show the same run without shipping benchmark libraries to visitors. Commit the snapshot
and README together. Running without `--write` leaves the published results unchanged.

The comparison measures warmed highlight-to-HTML calls with an explicit TypeScript language.
Package loading and initialization happen before timing. In Chrome, each library and input size runs
the TypeScript bundle described below in a new worker. In Node, each runs in a separate process, with
garbage collection before each timed sample. The generated source is
repeated TypeScript interfaces and classes, so these results describe that workload rather than
all languages, real-world files, browser rendering, or highlighting quality. The snapshot includes
actual source bytes, iterations, sample spread, and library versions for inspection.

## Comparison bundle sizes

The large-file suite also measures browser ESM bundles with Bun (available on
`PATH`, or set `BUN_BIN`). All bundles export a working highlight-to-HTML function. They are
minified with the same bundler settings and gzip-compressed with Node at level 9. Sizes exclude
theme CSS, source maps, and application code. Required grammar dependencies are included. For
TypeScript only:

- Sugar High: `sugar-high/core` plus `sugar-high/lang/typescript`.
- PrismJS: core plus C-like, JavaScript, and TypeScript grammars.
- highlight.js: core plus the TypeScript grammar.
- gpu-lexer: the default entry, whose one model reads every language, so its size is the same in every
  row. It returns spans; the bundle adds a few lines that turn them into HTML.

Sugar High's TypeScript includes JSX, but the other two selections do not highlight it. The
"Gzip with JSX" row adds what each library needs: the markup, JSX, and TSX grammars for PrismJS, and
the XML grammar for highlight.js.

Two more rows include several languages, with JSX. The languages are the same for the three libraries
with grammars:

- 14 languages: HTML, CSS, JavaScript, TypeScript, JSON, Shell, YAML, Markdown, Diff, Python, Go, Rust,
  Java, and SQL.
- 28 languages: every language these three libraries share, adding C, C++, C#, GLSL, Ruby, Kotlin, Swift,
  PHP, TOML, PowerShell, Dockerfile, GraphQL, Lua, and Elixir.

The homepage compares the 28-language sizes and shows Sugar High's JSX size. The README also has the
TypeScript-only sizes and the size of the complete Sugar High package, which adds Vue, Svelte, HCL, and
Zig. PrismJS and highlight.js split some languages into more token types, which adds to their size.

These sizes describe selective imports, not each package's default entry or its full language
catalog. Node timing uses the existing public highlighting calls (Sugar High's root API, Prism's
`highlight`, and highlight.js with an explicit language). Every bundle is checked for highlighted
output before its timing starts. The snapshot records the Bun version and
exact byte counts, and the generated README and website share those measurements.
