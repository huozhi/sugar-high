// Point at a problem in a file:  node frame.js src/cart.ts:3:10-28 "Expected a number, got a string"
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { clean, color, style, width } from './shared.js'

/** Lines and columns start at 1. `end` is the column after the last marked character. */
export function codeFrame(source, { file, line, column, end = column + 1, message }) {
  const lines = source.replace(/\r?\n$/, '').split(/\r?\n/)
  const colored = color(lines.join('\n'), extname(file).slice(1)).split('\n')
  const first = Math.max(1, line - 2)
  const last = Math.min(lines.length, line + 2)
  const gutter = String(last).length
  const output = [`${style(1, clean(`${file}:${line}:${column}`))} ${clean(message)}`]
  for (let n = first; n <= last; n++) {
    const marker = n === line ? style(31, '>') : ' '
    output.push(`${marker} ${style(90, `${String(n).padStart(gutter)} |`)} ${colored[n - 1]}`)
    if (n === line) {
      const text = lines[n - 1]
      // Keep tabs, so the marks line up at any tab size.
      const indent = text.slice(0, column - 1).replace(/[^\t]+/g, part => ' '.repeat(width(part)))
      const marks = '^'.repeat(Math.max(1, width(text.slice(column - 1, end - 1))))
      output.push(`  ${style(90, `${' '.repeat(gutter)} |`)} ${indent}${style(31, marks)}`)
    }
  }
  return output.join('\n')
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const [, file, line, column, end] = /^(.+?):(\d+):(\d+)(?:-(\d+))?$/.exec(process.argv[2] ?? '') ?? []
  if (!file) {
    console.error('Usage: node frame.js <file>:<line>:<column>[-<end>] <message>')
    process.exit(1)
  }
  console.log(codeFrame(readFileSync(file, 'utf8'), {
    file, line: +line, column: +column, end: end && +end, message: process.argv[3] ?? '',
  }))
}
