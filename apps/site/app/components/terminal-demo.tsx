import { highlight } from 'sugar-high'
import { ansi } from 'sugar-high/ansi'
import { parse } from 'sugar-high/core'
import * as typescript from 'sugar-high/lang/typescript'
import { CopyButton } from './copy-button'
import './terminal-demo.css'

const usage = `import { ansi } from 'sugar-high/ansi'
import { parse } from 'sugar-high/core'
import * as typescript from 'sugar-high/lang/typescript'

console.log(ansi(parse('const ready = true', typescript)))`

const code = parse(`function total(items: Item[]): number {
  const prices = items.map(i => i.price)
  return prices.join(' + ')
}`, typescript)

// The page's code colors act as the terminal's palette.
const palette: Record<string, string> = {
  31: 'keyword', 32: 'string', 33: 'class', 34: 'entity', 35: 'keyword', 36: 'property', 37: 'sign', 90: 'comment',
}

const color = (code: number, text: string) => `\x1b[${code}m${text}\x1b[39m`

// Only the code is colored by Sugar High. The tool's own text stays plain, except for its pointers.
const frame = ansi(code, { colors: { sign: 37 } }).split('\n')
  .map((line, index) => `${index === 2 ? color(31, '>') : ' '} ${color(37, `${index + 1} |`)} ${line}`)
frame.splice(3, 0, `    ${color(37, '|')} ${' '.repeat(9)}${color(31, '^'.repeat(18))}`)

const output = [`${color(37, '$')} node check.js`, 'cart.ts:3:10 Expected a number, got a string', ...frame].join('\n')

/** Show text the way a terminal does: each escape sequence colors what follows it. */
const screen = output.split('\x1b[').map((part, index) => {
  if (!index) return part
  const end = part.indexOf('m')
  const type = palette[part.slice(0, end)]
  return <span key={index} style={type ? { color: `var(--sh-${type})` } : undefined}>{part.slice(end + 1)}</span>
})

export default function TerminalDemo() {
  return (
    <section className="terminal" aria-labelledby="terminal-title">
      <h2 id="terminal-title">Terminal Highlights</h2>
      <p>Color code in your CLI with <code>sugar-high/ansi</code></p>
      <pre className="terminal__screen">{screen}</pre>
      <div className="terminal__usage">
        <pre><code dangerouslySetInnerHTML={{ __html: highlight(usage, { lang: 'typescript' }) }} /></pre>
        <CopyButton codeSnippet={usage} aria-label="Copy terminal example" />
      </div>
    </section>
  )
}
