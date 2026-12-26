import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { stripVTControlCharacters as strip } from 'node:util'
import { renderDiff } from './diff.js'
import { codeFrame } from './frame.js'
import { createRenderer } from './stream.js'

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url), 'utf8')

test('stream colors code by its fence and keeps context across lines', () => {
  const render = createRenderer()
  const lines = ['# Title', '```ts', '/* a', 'const b */', 'const c = 1', '```', 'const d'].map(line => render(line))
  assert.equal(strip(lines[0]), 'Title')
  assert.match(lines[3], /\x1b\[90mconst b \*\//)
  assert.match(lines[4], /\x1b\[35mconst/)
  assert.equal(lines[6], 'const d')
})

test('stream drops control characters and leaves unknown languages plain', () => {
  const render = createRenderer()
  assert.equal(render('a\x1b[2Jb'), 'a[2Jb')
  render('```nope')
  assert.equal(render('const a'), '  const a')
})

test('frame marks line up after tabs and wide characters', () => {
  const frame = strip(codeFrame("\tlet 名 = '你'", { file: 'a.ts', line: 1, column: 6, end: 7, message: 'x' }))
  assert.equal(frame.split('\n')[2], '    | \t    ^^')
})

test('diff keeps every code line and pads the background', () => {
  const lines = strip(renderDiff(sample('change.diff'), { columns: 60 })).split('\n')
  assert(lines.includes('- ' + "  return prices.join(' + ')".padEnd(58)))
  assert(lines.includes('+ ' + '    return cart.total == 7'.padEnd(58)))
  assert(lines.includes('check.py'))
})
