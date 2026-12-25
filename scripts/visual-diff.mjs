// Compare highlighting between a base ref and the working tree, and print Markdown for a
// pull request description. See AGENTS.md for when to use it.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { LANGUAGE_EXAMPLES } from '../apps/site/app/language-examples.ts'
import { renderDiff, TOKEN_TYPES } from './visual-diff-svg.ts'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const CONTEXT = 2
const MAX_EXAMPLES = 3

const usage = `Usage: pnpm visual-diff [snippet files | -] [options]

Compares highlighting of the snippets and of every website language example.

  --lang <name>   Language of the snippets; defaults to the file extension
  --base <ref>    Base ref; defaults to the merge base with upstream/main or origin/main
  --push          Push the images to your GitHub remote and print Markdown that shows them.
                  Without it, images are only written to a temporary directory.
  --remote <name> Remote for --push; defaults to origin`

function readOptions() {
  const args = process.argv.slice(2).filter((arg, index) => index || arg !== '--')
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      lang: { type: 'string' },
      base: { type: 'string' },
      push: { type: 'boolean' },
      remote: { type: 'string', default: 'origin' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  return { ...values, files: positionals }
}

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

/**
 * Push images as a commit of their own, without touching the index, working tree, or any branch.
 * A ref outside refs/heads keeps the commit alive without starting deployments or CI.
 * @returns the URL prefix for the images, pinned to the commit
 */
function pushImages(files, remote) {
  const url = git('remote', 'get-url', '--push', remote)
  const repository = url.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/)?.[1]
  if (!repository) throw new Error(`Remote "${remote}" is not a GitHub repository.`)
  const entries = files.map(({ file, path }) => `100644 blob ${git('hash-object', '-w', path)}\t${file}`)
  const tree = execFileSync('git', ['mktree'], { cwd: root, encoding: 'utf8', input: entries.join('\n') + '\n' }).trim()
  const commit = git('commit-tree', tree, '-m', 'visual diff images')
  // One ref per commit, so rerunning never removes images that a description still shows.
  execFileSync('git', ['push', '--quiet', remote, `${commit}:refs/visual-diffs/${commit}`], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] })
  return `https://raw.githubusercontent.com/${repository}/${commit}`
}

/** Forks usually track this repository as `upstream`, and their own `origin/main` may be behind. */
function defaultBase() {
  const remotes = git('remote').split('\n')
  return git('merge-base', remotes.includes('upstream') ? 'upstream/main' : 'origin/main', 'HEAD')
}

async function loadVersion(directory) {
  const load = file => import(pathToFileURL(join(directory, 'lib', file)).href)
  const [{ parse }, { lang, languages }] = await Promise.all([load('core.js'), load('lang.js')])
  return { parse, lang, configs: new Map(languages.map(({ id, config }) => [id, config])) }
}

async function loadBase(ref, directory) {
  const archive = join(directory, 'base.tar')
  const output = join(directory, 'base')
  mkdirSync(output)
  execFileSync('git', ['archive', '-o', archive, ref, 'packages/sugar-high'], { cwd: root })
  execFileSync('tar', ['-xf', archive, '-C', output])
  return loadVersion(join(output, 'packages/sugar-high'))
}

/** Flatten to one entry per character, so token boundaries that look the same compare equal. */
function characters(version, code, lang) {
  const { lines } = version.parse(code, version.configs.get(lang))
  return lines.flatMap((line, index) => [
    ...(index ? [{ char: '\n', type: TOKEN_TYPES.indexOf('break') }] : []),
    ...line.tokens.flatMap(({ type, value }) => Array.from(value, char => ({
      char,
      type: TOKEN_TYPES.indexOf(char.trim() ? type : 'space'),
    }))),
  ])
}

const same = (a, b) => a.char === b.char && a.type === b.type

/** Set `changed` on both sides. Returns whether the highlighted text itself is unchanged. */
function markChanges(before, after) {
  const sameText = before.length === after.length && before.every(({ char }, i) => char === after[i].char)
  if (sameText) {
    before.forEach((entry, i) => { entry.changed = after[i].changed = !same(entry, after[i]) })
    return true
  }
  const shortest = Math.min(before.length, after.length)
  let start = 0
  while (start < shortest && same(before[start], after[start])) start++
  let end = 0
  while (end < shortest - start && same(before.at(-1 - end), after.at(-1 - end))) end++
  for (const side of [before, after]) {
    side.forEach((entry, i) => { entry.changed = i >= start && i < side.length - end })
  }
  return false
}

function toLines(entries) {
  const lines = [[]]
  for (const { char, type, changed } of entries) {
    if (char === '\n') {
      lines.push([])
      continue
    }
    const line = lines.at(-1)
    const last = line.at(-1)
    if (last && last[0] === type && last[2] === +changed) last[1] += char
    else line.push([type, char, +changed])
  }
  if (lines.length > 1 && !lines.at(-1).length) lines.pop()
  return lines
}

/** Keep lines near a change and replace each omitted stretch with `null`. */
function crop(lines, changed) {
  const result = []
  lines.forEach((line, index) => {
    if (changed.some(at => Math.abs(at - index) <= CONTEXT)) result.push(line)
    else if (result.at(-1) !== null) result.push(null)
  })
  return result
}

function describeChanges(before, after) {
  const rows = new Set()
  for (let i = 0; i < before.length; i++) {
    if (!before[i].changed) continue
    const [from, to] = [before[i].type, after[i].type]
    let text = ''
    while (before[i]?.changed && before[i].type === from && after[i].type === to) text += before[i++].char
    i--
    rows.add(`${codeSpan(text)}: ${TOKEN_TYPES[from]} → ${TOKEN_TYPES[to]}`)
  }
  return [...rows]
}

function codeSpan(text) {
  const fence = '`'.repeat(Math.max(0, ...(text.match(/`+/g) ?? []).map(run => run.length)) + 1)
  return `${fence} ${text} ${fence}`
}

function compare({ name, lang, code }, base, current) {
  const before = characters(base, code, lang)
  const after = characters(current, code, lang)
  const sameText = markChanges(before, after)
  if (!before.some(entry => entry.changed) && !after.some(entry => entry.changed)) return undefined
  const sides = [toLines(before), toLines(after)]
  if (sameText) {
    const changed = sides[0].flatMap((line, i) => line.some(run => run[2]) ? [i] : [])
    sides.forEach((lines, i) => { sides[i] = crop(lines, changed) })
  }
  return {
    name,
    lang,
    before: sides[0],
    after: sides[1],
    changes: sameText ? describeChanges(before, after) : ['The highlighted text itself differs.'],
  }
}

function toMarkdown(diff, image) {
  const list = diff.changes.slice(0, 20).map(change => `- ${change}`)
  if (diff.changes.length > 20) list.push(`- …and ${diff.changes.length - 20} more`)
  return `![Highlighting before and after: ${diff.name}](${image})\n\n<details>\n<summary>Token changes</summary>\n\n${list.join('\n')}\n\n</details>`
}

async function main() {
  const options = readOptions()
  if (options.help) return console.log(usage)

  const temporary = mkdtempSync(join(tmpdir(), 'sugar-high-visual-diff-'))
  try {
    const ref = options.base ?? defaultBase()
    const [base, current] = await Promise.all([
      loadBase(ref, temporary),
      loadVersion(join(root, 'packages/sugar-high')),
    ])

    const snippets = options.files.map(file => {
      const name = options.lang ?? extname(file)
      const lang = current.lang(name)
      if (!lang) throw new Error(`Unknown language "${name}" for ${file}. Pass --lang.`)
      // pnpm runs scripts from the repository root; INIT_CWD is where the user typed the command.
      const path = file === '-' ? 0 : resolve(process.env.INIT_CWD ?? '.', file)
      return { name: `${lang} snippet`, lang, code: readFileSync(path, 'utf8').replaceAll('\r\n', '\n') }
    })
    const examples = Object.entries(LANGUAGE_EXAMPLES)
      .map(([lang, code]) => ({ name: `${lang} website example`, lang, code }))

    const diffs = snippets.map(snippet => compare(snippet, base, current))
    const regressions = examples.map(example => compare(example, base, current)).filter(Boolean)

    const shown = [...diffs.filter(Boolean), ...regressions.slice(0, MAX_EXAMPLES)]
    const output = mkdtempSync(join(tmpdir(), 'sugar-high-visual-diff-images-'))
    const files = shown.map((diff, index) => {
      const file = `${index + 1}-${diff.lang}.svg`
      const path = join(output, file)
      writeFileSync(path, renderDiff(diff))
      return { file, path }
    })
    const prefix = options.push && files.length ? pushImages(files, options.remote) : output
    const section = diff => toMarkdown(diff, `${prefix}/${files[shown.indexOf(diff)].file}`)

    const sections = ['### Visual diff']
    diffs.forEach((diff, i) => sections.push(diff
      ? section(diff)
      : `The ${snippets[i].name} looks the same before and after.`))
    sections.push(regressions.length
      ? `${regressions.length} of ${examples.length} website examples changed: ${regressions.map(diff => diff.lang).join(', ')}.`
      : `None of the ${examples.length} website examples changed.`)
    for (const diff of regressions.slice(0, MAX_EXAMPLES)) sections.push(section(diff))
    if (!options.push && files.length) console.error('Images are local. Rerun with --push for Markdown that works on GitHub.')
    console.log(sections.join('\n\n'))
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
