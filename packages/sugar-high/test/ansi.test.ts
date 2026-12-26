import { stripVTControlCharacters } from 'node:util'
import { describe, expect, it } from 'vitest'
import { Terminal } from '@xterm/headless'
import { ansi } from 'sugar-high/ansi'
import { parse } from 'sugar-high/core'
import { languages } from 'sugar-high/lang'
import { taffy } from 'sugar-high/themes'
import * as typescript from '../lib/lang/typescript.js'

const source = `// note
/* two
   lines */
import { a } from "b"
const re = /a[/]b/g, text = \`one \${a + 1}
two\`
# heading "text" 'c'
<p class="x">it's {a / 2}</p>
-- end 你好 🍬`

const typed = (code: string, options?: Parameters<typeof ansi>[1]) => ansi(parse(code, typescript), options)

describe('ansi', () => {
  it('colors tokens with the terminal palette', () => {
    expect(typed(`const a = 'b' // c`)).toBe(
      `\x1b[35mconst \x1b[39ma = \x1b[32m'b' \x1b[90m// c\x1b[39m`,
    )
    expect(typed('a + b')).toBe('a + b')
    expect(typed('')).toBe('')
  })

  it('accepts other colors and can leave a token uncolored', () => {
    expect(typed('const a = 1', { colors: { keyword: '38;2;1;2;3', class: '' } })).toBe(
      '\x1b[38;2;1;2;3mconst \x1b[39ma = 1',
    )
  })

  it('accepts foreground codes with byte-sized palette indexes and RGB channels', () => {
    for (const keyword of [30, 37, 39, 90, 97, '38;5;255', '38;2;0;128;255']) {
      expect(typed('const', { colors: { keyword } })).toBe(`\x1b[${keyword}mconst\x1b[39m`)
    }
    expect(typed('const', { colors: { keyword: '38:2::1:2:3' } })).toBe('\x1b[38;2;1;2;3mconst\x1b[39m')
  })

  it('rejects styles that a foreground reset cannot undo and malformed colors', () => {
    for (const keyword of [0, 1, 41, '1;35', '35;4', '38;5;256', '38;2;1;2', '38;2;1;2;300', '38;2;1;2;3;1']) {
      expect(typed('const x', { colors: { keyword } })).toBe('const x')
    }
  })

  it('accepts hex colors and theme palettes', () => {
    expect(typed('const a', { colors: { keyword: '#8D85ff', identifier: '#f0a' } })).toBe(
      '\x1b[38;2;141;133;255mconst \x1b[38;2;255;0;170ma\x1b[39m',
    )
    expect(typed('const a', { colors: taffy.dark })).toBe(
      '\x1b[38;2;255;173;168mconst \x1b[38;2;212;212;212ma\x1b[39m',
    )
  })

  it('leaves colors a terminal cannot show uncolored', () => {
    for (const keyword of ['var(--keyword)', 'red', '#12', '#12345678', '35m\x1b[2J']) {
      expect(typed('const a', { colors: { keyword } })).toBe('const a')
    }
  })

  it.each(languages.map(({ id, config }) => [id, config] as const))('keeps %s source text and line colors intact', (_, config) => {
    const output = ansi(parse(source, config))
    expect(stripVTControlCharacters(output)).toBe(source)
    for (const line of output.split('\n')) {
      const codes = line.match(/\x1b\[\d+m/g)
      if (codes) expect(codes.at(-1)).toBe('\x1b[39m')
    }
  })

  it('normalizes line endings', () => {
    expect(typed('a\r\nb\r\n')).toBe('a\nb\n')
  })

  it('shows control characters instead of sending them', () => {
    const output = typed(`const a = '\x1b[2J\x07' // \x1b]0;title\x07 \x9b31m \x7f\rb\tc`)
    expect(stripVTControlCharacters(output)).toBe(`const a = '␛[2J␇' // ␛]0;title␇ �31m ␡␍b\tc`)
  })

  it('shows the expected text and colors in a terminal', async () => {
    const terminal = new Terminal({ allowProposedApi: true, convertEol: true })
    const code = `/* a\n b */ const x = '\x1b[2J'\nx`
    await new Promise<void>(resolve => terminal.write(typed(code) + '!', resolve))
    const row = (index: number) => terminal.buffer.active.getLine(index)!
    const color = (index: number, column: number) => {
      const cell = row(index).getCell(column)!
      return cell.isFgDefault() ? undefined : cell.getFgColor()
    }
    expect([0, 1, 2].map(index => row(index).translateToString(true))).toEqual(['/* a', ` b */ const x = '␛[2J'`, 'x!'])
    // Palette indexes: 8 bright black, 5 magenta, 2 green.
    expect([color(0, 0), color(1, 1), color(1, 6), color(1, 16), color(2, 0), color(2, 1)])
      .toEqual([8, 8, 5, 2, undefined, undefined])
  })
})
