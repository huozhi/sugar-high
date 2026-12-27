// Color a patch, with the code's own colors on top:  git diff | node diff.js [--light]
import { extname } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { clean, color, style, width } from './shared.js'

const backgrounds = {
  dark: { '+': '48;2;20;50;34', '-': '48;2;66;28;30' },
  light: { '+': '48;2;218;245;225', '-': '48;2;255;226;224' },
}

export function renderDiff(patch, { columns = 80, mode = 'dark' } = {}) {
  const output = []
  let name = ''
  let hunk = []
  let left = 0
  let right = 0

  const flush = () => {
    // Each side is complete code on its own, so comments and strings that span lines keep their color.
    const side = skip => color(hunk.filter(line => line[0] !== skip).map(line => line.slice(1)).join('\n'), name).split('\n')
    const before = side('+')
    const after = side('-')
    for (const line of hunk) {
      const sign = line[0]
      const old = sign === '+' ? '' : before.shift()
      const code = sign === '-' ? old : after.shift()
      const text = `${sign} ${code}`
      const padding = ' '.repeat(Math.max(0, columns - width(line) - 1))
      // ansi() resets only the text color, so the background reaches the end of the line.
      output.push(sign === ' ' ? text : style(backgrounds[mode][sign], text + padding))
    }
    hunk = []
  }

  // Git colors the patch itself when it runs a pager.
  for (const raw of stripVTControlCharacters(patch).replace(/\r?\n$/, '').split(/\r?\n/)) {
    // Tabs would leave gaps in the background.
    const line = clean(raw).replaceAll('\t', '  ')
    if (left > 0 || right > 0) {
      if (line[0] === '\\') continue
      if (line[0] !== '+') left--
      if (line[0] !== '-') right--
      hunk.push(line || ' ')
      if (left <= 0 && right <= 0) flush()
      continue
    }
    const range = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@ ?(.*)/.exec(line)
    if (range) {
      left = +(range[1] ?? 1)
      right = +(range[2] ?? 1)
      output.push(style(90, `⋯ ${range[3]}`))
    } else if (line.startsWith('diff --git ')) {
      const file = line.slice(line.lastIndexOf(' b/') + 3)
      name = extname(file).slice(1)
      output.push((output.length ? '\n' : '') + style(1, file))
    } else if (!/^(index |--- |\+\+\+ |\\)/.test(line)) {
      // Keep commit messages, file stats, and renames.
      output.push(line)
    }
  }
  if (hunk.length) flush()
  return output.join('\n')
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  let patch = ''
  process.stdin.setEncoding('utf8')
  for await (const chunk of process.stdin) patch += chunk
  console.log(renderDiff(patch, {
    // Git sets COLUMNS for its pager.
    columns: process.stdout.columns ?? (Number(process.env.COLUMNS) || 80),
    mode: process.argv.includes('--light') ? 'light' : 'dark',
  }))
}
