import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { cpus, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

const script = fileURLToPath(import.meta.url)
const sugarHighVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version
const engines = [
  { id: 'sugar-high', label: 'Sugar High', version: sugarHighVersion },
  { id: 'prismjs', label: 'PrismJS', version: '1.30.0' },
  { id: 'highlight.js', label: 'highlight.js', version: '11.12.0' },
]
const phases = [
  { id: 'sugar-high-parse', label: 'parse' },
  { id: 'sugar-high-render', label: 'render parsed result' },
]

// Languages that all three libraries support, by their name in each: Sugar High, PrismJS, highlight.js.
// PrismJS names include required grammars, in load order. The first 14 are the most common ones.
const sharedLanguages = [
  ['html', ['markup'], 'xml'],
  ['css', ['css'], 'css'],
  ['javascript', ['clike', 'javascript'], 'javascript'],
  ['typescript', ['typescript', 'jsx', 'tsx'], 'typescript'],
  ['json', ['json'], 'json'],
  ['shell', ['bash'], 'bash'],
  ['yaml', ['yaml'], 'yaml'],
  ['markdown', ['markdown'], 'markdown'],
  ['diff', ['diff'], 'diff'],
  ['python', ['python'], 'python'],
  ['go', ['go'], 'go'],
  ['rust', ['rust'], 'rust'],
  ['java', ['java'], 'java'],
  ['sql', ['sql'], 'sql'],
  ['c', ['c'], 'c'],
  ['cpp', ['cpp'], 'cpp'],
  ['csharp', ['csharp'], 'csharp'],
  ['glsl', ['glsl'], 'glsl'],
  ['ruby', ['ruby'], 'ruby'],
  ['kotlin', ['kotlin'], 'kotlin'],
  ['swift', ['swift'], 'swift'],
  ['php', ['markup-templating', 'php'], 'php'],
  ['toml', ['toml'], 'ini'],
  ['powershell', ['powershell'], 'powershell'],
  ['dockerfile', ['docker'], 'dockerfile'],
  ['graphql', ['graphql'], 'graphql'],
  ['lua', ['lua'], 'lua'],
  ['elixir', ['elixir'], 'elixir'],
]

function positiveNumber(value, fallback) {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : fallback
}

function sourceBlock(index) {
  return `
interface User${index} {
  id: number
  name: string
  roles: readonly string[]
  active: boolean
}

export class UserService${index} {
  #cache = new Map<number, User${index}>()

  async find(id: number): Promise<User${index} | null> {
    // Return a cached user before requesting the API.
    const cached = this.#cache.get(id)
    if (cached?.active) return cached

    const response = await fetch(\`/api/users/\${id}?source=benchmark\`)
    if (!response.ok) return null

    const user = (await response.json()) as User${index}
    this.#cache.set(id, user)
    return { ...user, roles: user.roles.filter(Boolean) }
  }
}
`
}

function makeSource(targetBytes) {
  const blocks = [
    "import type { ReadonlyDeep } from './types'\n",
    "export type Status = 'idle' | 'loading' | 'ready' | 'error'\n",
  ]
  let bytes = blocks[0].length + blocks[1].length

  for (let index = 0; bytes < targetBytes; index++) {
    const block = sourceBlock(index)
    blocks.push(block)
    bytes += block.length
  }

  return blocks.join('')
}

function comparisonModule(...path) {
  const directory = process.env.SUGAR_HIGH_BENCH_MODULES
  if (!directory) throw new Error('Comparison packages are not installed. Run the benchmark through pnpm.')
  return pathToFileURL(join(directory, 'node_modules', ...path)).href
}

async function loadHighlighter(engine) {
  if (engine === 'sugar-high') {
    const { highlight } = await import('../lib/index.js')
    return source => highlight(source, { lang: 'typescript' })
  }

  if (engine === 'prismjs') {
    const { default: Prism } = await import(comparisonModule('prismjs', 'prism.js'))
    await import(comparisonModule('prismjs', 'components', 'prism-typescript.js'))
    return source => Prism.highlight(source, Prism.languages.typescript, 'typescript')
  }

  if (engine === 'highlight.js') {
    const [{ default: hljs }, { default: typescript }] = await Promise.all([
      import(comparisonModule('highlight.js', 'es', 'core.js')),
      import(comparisonModule('highlight.js', 'es', 'languages', 'typescript.js')),
    ])
    hljs.registerLanguage('typescript', typescript)
    return source => hljs.highlight(source, { language: 'typescript', ignoreIllegals: true }).value
  }

  throw new Error(`Unknown highlighter: ${engine}`)
}

async function loadOperation(engine, source) {
  if (engine === 'sugar-high-parse' || engine === 'sugar-high-render') {
    const [{ parse, render }, typescript] = await Promise.all([
      import('../lib/core.js'),
      import('../lib/lang/typescript.js'),
    ])
    if (engine === 'sugar-high-parse') return () => parse(source, typescript)

    const parsed = parse(source, typescript)
    return () => render(parsed)
  }

  const highlight = await loadHighlighter(engine)
  return () => highlight(source)
}

function resultWeight(result) {
  return typeof result === 'string' ? result.length : result.lines.length
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

async function runWorker() {
  const engine = process.argv[3]
  const targetKiB = positiveNumber(process.argv[4], 100)
  const iterations = Math.ceil(positiveNumber(process.argv[5], 3))
  const runs = Math.ceil(positiveNumber(process.argv[6], 3))
  const source = makeSource(targetKiB * 1024)
  const sourceBytes = Buffer.byteLength(source)
  const operation = await loadOperation(engine, source)
  let output = operation()

  if (typeof output === 'string' && !output.includes('<span')) {
    throw new Error(`${engine} did not produce highlighted HTML`)
  }
  if (typeof output !== 'string' && !Array.isArray(output.lines)) {
    throw new Error(`${engine} did not produce parsed lines`)
  }

  const outputBytes = typeof output === 'string' ? Buffer.byteLength(output) : undefined
  output = undefined

  const warmupIterations = Math.max(1, Math.min(10, Math.ceil(512 * 1024 / sourceBytes)))
  for (let index = 0; index < warmupIterations; index++) operation()

  global.gc?.()
  const heapBefore = process.memoryUsage().heapUsed
  let retainedResult = operation()
  global.gc?.()
  const retainedHeapMiB = Math.max(0, process.memoryUsage().heapUsed - heapBefore) / 1024 / 1024
  let checksum = resultWeight(retainedResult)
  retainedResult = undefined
  global.gc?.()

  const samples = []
  for (let run = 0; run < runs; run++) {
    global.gc?.()
    const start = process.hrtime.bigint()
    for (let iteration = 0; iteration < iterations; iteration++) {
      checksum += resultWeight(operation())
    }
    const elapsedSeconds = Number(process.hrtime.bigint() - start) / 1e9
    samples.push({
      milliseconds: elapsedSeconds * 1000 / iterations,
      mibPerSecond: sourceBytes * iterations / elapsedSeconds / 1024 / 1024,
    })
  }

  const throughput = samples.map(sample => sample.mibPerSecond)
  const result = {
    engine,
    targetKiB,
    sourceBytes,
    outputBytes,
    iterations,
    runs,
    milliseconds: median(samples.map(sample => sample.milliseconds)),
    mibPerSecond: median(throughput),
    spreadPercent: (Math.max(...throughput) - Math.min(...throughput)) / median(throughput) * 100,
    retainedHeapMiB,
    checksum,
  }
  process.stdout.write(JSON.stringify(result))
}

function formatSize(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(2)} MiB`
    : `${(bytes / 1024).toFixed(0)} KiB`
}

function installComparisons() {
  const directory = mkdtempSync(join(tmpdir(), 'sugar-high-benchmark-'))
  const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
  process.stderr.write('Installing temporary benchmark comparisons...\n')

  try {
    execFileSync(pnpm, [
      'add',
      '--dir', directory,
      '--ignore-workspace',
      '--ignore-scripts',
      '--save-exact',
      '--lockfile=false',
      ...engines.slice(1).map(engine => `${engine.id}@${engine.version}`),
    ], { stdio: ['ignore', 'pipe', 'pipe'] })
    return directory
  } catch (error) {
    rmSync(directory, { recursive: true, force: true })
    if (error.stderr) process.stderr.write(error.stderr)
    throw error
  }
}

async function measureBundles(directory) {
  const sugar = fileURLToPath(new URL('../lib/', import.meta.url))
  const typescript = {
    'sugar-high': `
      import { parse, render } from ${JSON.stringify(join(sugar, 'core.js'))}
      import * as typescript from ${JSON.stringify(join(sugar, 'lang/typescript.js'))}
      export const highlight = source => render(parse(source, typescript))
    `,
    'prismjs': `
      import Prism from 'prismjs/components/prism-core.js'
      import 'prismjs/components/prism-clike.js'
      import 'prismjs/components/prism-javascript.js'
      import 'prismjs/components/prism-typescript.js'
      export const highlight = source => Prism.highlight(source, Prism.languages.typescript, 'typescript')
    `,
    'highlight.js': `
      import hljs from 'highlight.js/lib/core'
      import typescript from 'highlight.js/lib/languages/typescript'
      hljs.registerLanguage('typescript', typescript)
      export const highlight = source => hljs.highlight(source, { language: 'typescript', ignoreIllegals: true }).value
    `,
  }
  // Sugar High's TypeScript includes JSX. The other libraries need more grammars for it.
  const tsx = {
    'sugar-high': typescript['sugar-high'],
    'prismjs': `
      import Prism from 'prismjs/components/prism-core.js'
      import 'prismjs/components/prism-markup.js'
      import 'prismjs/components/prism-clike.js'
      import 'prismjs/components/prism-javascript.js'
      import 'prismjs/components/prism-typescript.js'
      import 'prismjs/components/prism-jsx.js'
      import 'prismjs/components/prism-tsx.js'
      export const highlight = source => Prism.highlight(source, Prism.languages.tsx, 'tsx')
    `,
    'highlight.js': `
      import hljs from 'highlight.js/lib/core'
      import typescript from 'highlight.js/lib/languages/typescript'
      import xml from 'highlight.js/lib/languages/xml'
      hljs.registerLanguage('typescript', typescript)
      hljs.registerLanguage('xml', xml)
      export const highlight = source => hljs.highlight(source, { language: 'typescript', ignoreIllegals: true }).value
    `,
  }
  const languageEntries = languages => ({
    'sugar-high': `
      import { parse, render } from ${JSON.stringify(join(sugar, 'core.js'))}
      ${languages.map(([name]) => `import * as ${name} from ${JSON.stringify(join(sugar, `lang/${name}.js`))}`).join('\n')}
      const languages = { ${languages.map(([name]) => name).join(', ')} }
      export const highlight = (source, [name]) => render(parse(source, languages[name]))
    `,
    'prismjs': `
      import Prism from 'prismjs/components/prism-core.js'
      ${languages.flatMap(([, names]) => names).map(name => `import 'prismjs/components/prism-${name}.js'`).join('\n')}
      export const highlight = (source, [, names]) => Prism.highlight(source, Prism.languages[names.at(-1)], names.at(-1))
    `,
    'highlight.js': `
      import hljs from 'highlight.js/lib/core'
      ${languages.map(([, , name]) => `import ${name} from 'highlight.js/lib/languages/${name}'\nhljs.registerLanguage('${name}', ${name})`).join('\n')}
      export const highlight = (source, [, , name]) => hljs.highlight(source, { language: name }).value
    `,
  })
  const bun = process.env.BUN_BIN || 'bun'
  const measure = async (name, entries, isHighlighted) => {
    const bundles = []
    for (const engine of engines) {
      const entry = join(directory, `${engine.id}-${name}-entry.js`)
      const output = join(directory, `${engine.id}-${name}-bundle.mjs`)
      writeFileSync(entry, entries[engine.id])
      execFileSync(bun, ['build', entry, '--bundle', '--minify', '--target=browser', `--outfile=${output}`], { stdio: 'pipe' })
      const bundled = readFileSync(output)
      const { highlight } = await import(pathToFileURL(output).href)
      if (!isHighlighted(highlight)) throw new Error(`${engine.id} bundle did not highlight ${name}`)
      bundles.push({ engine: engine.id, minified: bundled.byteLength, gzip: gzipSync(bundled, { level: 9 }).byteLength })
    }
    return bundles
  }
  // A missing grammar throws, so highlighting once in every language proves the bundle is complete.
  const measureLanguages = async languages => ({
    languages: languages.map(([name]) => name),
    results: await measure(`${languages.length}-languages`, languageEntries(languages), highlight =>
      languages.every(language => highlight('a = "b"', language))),
  })
  return {
    bundler: `Bun ${execFileSync(bun, ['--version'], { encoding: 'utf8' }).trim()}`,
    language: 'typescript',
    results: await measure('typescript', typescript, highlight => highlight(sourceBlock(0)).includes('<span')),
    // The tag name must be highlighted on its own, which plain TypeScript grammars do not do.
    tsx: await measure('tsx', tsx, highlight =>
      highlight('const card = <article title="Hi">Text</article>').includes('>article</span>')),
    languageSets: [
      await measureLanguages(sharedLanguages.slice(0, 14)),
      await measureLanguages(sharedLanguages),
    ],
  }
}

async function runBenchmarks(comparisonDirectory) {
  const bundles = await measureBundles(comparisonDirectory)
  const sizes = (process.env.BENCH_SIZES_KIB || '10,100,500')
    .split(',')
    .map(value => positiveNumber(value.trim(), 0))
    .filter(Boolean)
  const targetMiB = positiveNumber(process.env.BENCH_TARGET_MIB, 4)
  const runs = Math.ceil(positiveNumber(process.env.BENCH_RUNS, 3))
  const iterationOverride = positiveNumber(process.env.BENCH_ITERATIONS, 0)
  const results = []
  const phaseResults = []

  for (const size of sizes) {
    const iterations = iterationOverride || Math.max(3, Math.ceil(targetMiB * 1024 / size))
    for (const engine of engines) {
      const output = execFileSync(process.execPath, [
        '--expose-gc',
        script,
        '--worker',
        engine.id,
        String(size),
        String(iterations),
        String(runs),
      ], {
        encoding: 'utf8',
        env: { ...process.env, SUGAR_HIGH_BENCH_MODULES: comparisonDirectory },
        maxBuffer: 1024 * 1024,
      })
      results.push(JSON.parse(output))
    }
    for (const phase of phases) {
      const output = execFileSync(process.execPath, [
        '--expose-gc',
        script,
        '--worker',
        phase.id,
        String(size),
        String(iterations),
        String(runs),
      ], {
        encoding: 'utf8',
        env: { ...process.env, SUGAR_HIGH_BENCH_MODULES: comparisonDirectory },
        maxBuffer: 1024 * 1024,
      })
      phaseResults.push(JSON.parse(output))
    }
  }

  const report = results.map(result => {
    const sugarHigh = results.find(candidate => (
      candidate.sourceBytes === result.sourceBytes && candidate.engine === 'sugar-high'
    ))
    const engine = engines.find(candidate => candidate.id === result.engine)
    return {
      size: formatSize(result.sourceBytes),
      library: `${engine.label} ${engine.version}`,
      'ms / file': result.milliseconds.toFixed(2),
      throughput: `${result.mibPerSecond.toFixed(2)} MiB/s`,
      'vs Sugar High': `${(result.mibPerSecond / sugarHigh.mibPerSecond).toFixed(2)}×`,
      'sample range': `${result.spreadPercent.toFixed(1)}%`,
      '~heap / file': `${result.retainedHeapMiB.toFixed(1)} MiB`,
      'HTML / source': `${(result.outputBytes / result.sourceBytes).toFixed(2)}×`,
    }
  })

  const phaseReport = sizes.flatMap(size => {
    const sugarHigh = results.find(result => (
      result.engine === 'sugar-high' && result.targetKiB === size
    ))
    const matchingPhases = phaseResults.filter(result => result.targetKiB === size)
    return [
      { ...sugarHigh, label: 'parse + render' },
      ...phases.map(phase => ({
        ...matchingPhases.find(result => result.engine === phase.id),
        label: phase.label,
      })),
    ].map(result => ({
      size: formatSize(result.sourceBytes),
      phase: result.label,
      'ms / file': result.milliseconds.toFixed(2),
      'share of full': `${(result.milliseconds / sugarHigh.milliseconds * 100).toFixed(0)}%`,
      throughput: `${result.mibPerSecond.toFixed(2)} MiB/s`,
    }))
  })

  const snapshot = {
    measuredAt: new Date().toISOString(),
    engines,
    runtime: process.version,
    platform: `${process.platform} ${process.arch}`,
    cpu: cpus()[0]?.model,
    targetMiB,
    runs,
    results,
    phases: phaseResults,
    bundles,
  }

  if (process.argv.includes('--write')) {
    const readmeUrl = new URL('../README.md', import.meta.url)
    const readme = readFileSync(readmeUrl, 'utf8')
    const marker = /<!-- benchmark:start -->[\s\S]*?<!-- benchmark:end -->/
    if (!marker.test(readme)) throw new Error('README benchmark markers are missing')
    const rows = sizes.map(size => {
      const matching = results.filter(result => result.targetKiB === size)
      return `| ${formatSize(matching[0].sourceBytes)} | ${engines.map(engine => matching.find(result => result.engine === engine.id).milliseconds.toFixed(2)).join(' | ')} |`
    })
    const bundleRows = [
      ['Minified', bundles.results, 'minified'],
      ['Gzip', bundles.results, 'gzip'],
      ['Gzip with JSX', bundles.tsx, 'gzip'],
      ...bundles.languageSets.map(({ languages, results }) => [`Gzip with ${languages.length} languages`, results, 'gzip']),
    ].map(([label, sizes, metric]) =>
      `| ${label} (KiB) | ${engines.map(engine => (sizes.find(result => result.engine === engine.id)[metric] / 1024).toFixed(2)).join(' | ')} |`
    )
    const markdown = [
      '<!-- benchmark:start -->',
      `Measured ${snapshot.measuredAt.slice(0, 10)} with Node ${snapshot.runtime}, ${snapshot.platform}, ${snapshot.cpu}.`,
      '',
      `| TypeScript | ${engines.map(engine => `${engine.label} ${engine.version}`).join(' | ')} |`,
      '| --- | ---: | ---: | ---: |',
      ...bundleRows,
      ...rows,
      '',
      `Median milliseconds per file; lower is better. ${runs} timed samples after warmup.`,
      'Sizes are browser bundles, minified with Bun; gzip uses level 9. Theme CSS is excluded. The first two',
      'rows are TypeScript only. Sugar High always includes JSX; the JSX row adds the grammars the other',
      'libraries need for it. The last two size rows cover the 14 most common languages, including JSX, and',
      'all 28 languages that the three libraries share.',
      'Loading and initialization are excluded. Each library highlights the same generated TypeScript',
      'into HTML using an explicit language. Grammars and HTML output differ; this is not a measure',
      'of highlighting quality or browser rendering speed. Results vary by machine and workload.',
      '<!-- benchmark:end -->',
    ].join('\n')
    writeFileSync(new URL('../../../docs/benchmark-results.json', import.meta.url), JSON.stringify(snapshot, null, 2) + '\n')
    writeFileSync(readmeUrl, readme.replace(marker, () => markdown))
    process.stderr.write('Updated docs/benchmark-results.json and packages/sugar-high/README.md\n')
  }

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(snapshot, null, 2))
    return
  }

  console.log('Large TypeScript highlight-to-HTML benchmark')
  console.log(`${process.version} · ${process.platform} ${process.arch} · ${cpus()[0]?.model || 'unknown CPU'}`)
  console.log(`${runs} timed runs per row; median reported; about ${targetMiB} MiB processed per run\n`)
  console.table(report)
  console.log(`\nBrowser bundles, TypeScript only unless noted (${bundles.bundler})\n`)
  console.table(bundles.results.map(result => ({
    library: result.engine,
    minified: `${(result.minified / 1024).toFixed(2)} KiB`,
    gzip: `${(result.gzip / 1024).toFixed(2)} KiB`,
    'gzip with JSX': `${(bundles.tsx.find(bundle => bundle.engine === result.engine).gzip / 1024).toFixed(2)} KiB`,
    ...Object.fromEntries(bundles.languageSets.map(({ languages, results }) => [
      `gzip, ${languages.length} languages`,
      `${(results.find(bundle => bundle.engine === result.engine).gzip / 1024).toFixed(2)} KiB`,
    ])),
  })))
  console.log('\nSugar High phases\n')
  console.table(phaseReport)
  console.log('\nPhase timings are measured independently, so their percentages need not sum to exactly 100%.')
  console.log('Retained heap is approximate and includes the returned highlighted HTML.')
  console.log('\nThe libraries use different grammars and emit different HTML, so this measures public API cost rather than feature equivalence.')
}

async function runSuite() {
  const comparisonDirectory = installComparisons()
  try {
    await runBenchmarks(comparisonDirectory)
  } finally {
    rmSync(comparisonDirectory, { recursive: true, force: true })
  }
}

if (process.argv[2] === '--worker') await runWorker()
else await runSuite()
