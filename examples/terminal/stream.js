// Color a Markdown answer while it arrives:  some-ai-cli "question" | node stream.js
import { clean, color, style } from './shared.js'

const inline = text => text
  .replace(/`([^`]+)`/g, (_, code) => style(36, code))
  .replace(/\*\*([^*]+)\*\*/g, (_, bold) => style(1, bold))

/** Returns a function that turns one Markdown line into terminal text, or nothing for a closing fence. */
export function createRenderer() {
  let fence = ''
  let name = ''
  let code = ''
  return line => {
    line = clean(line)
    const [, marks, info] = /^\s*(`{3,}|~{3,})\s*(\S*)/.exec(line) ?? []
    if (!fence && marks) {
      fence = marks
      name = info
      code = ''
      return style(90, `  ${name || 'text'}`)
    }
    if (fence && line.trim().startsWith(fence) && !info) {
      fence = ''
      return
    }
    if (fence) {
      // Earlier lines decide the color of this one, such as inside a block comment.
      code += (code && '\n') + line
      return '  ' + color(code, name).split('\n').at(-1)
    }
    if (/^#{1,6} /.test(line)) return style(1, line.replace(/^#+ /, ''))
    return inline(line.replace(/^(\s*)[-*] /, '$1• '))
  }
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const render = createRenderer()
  const print = line => {
    const text = render(line)
    if (text !== undefined) console.log(text)
  }
  let pending = ''
  process.stdin.setEncoding('utf8')
  // A finished line never changes, so nothing flickers.
  for await (const chunk of process.stdin) {
    const lines = (pending + chunk).split('\n')
    pending = lines.pop()
    for (const line of lines) print(line)
  }
  if (pending) print(pending)
}
