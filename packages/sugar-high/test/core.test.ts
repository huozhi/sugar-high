import { describe, expect, it } from 'vitest'
import { highlight } from 'sugar-high'
import { generate, parse, render, tokenize, type DisplayOptions } from 'sugar-high/core'
import * as css from '../lib/lang/css.js'
import * as html from '../lib/lang/html.js'
import * as javascript from '../lib/lang/javascript.js'
import * as markdown from '../lib/lang/markdown.js'
import * as python from '../lib/lang/python.js'
import * as rust from '../lib/lang/rust.js'
import * as typescript from '../lib/lang/typescript.js'

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;',
}

function encode(value: string) {
  return value.replace(/[&<>"']/g, character => entities[character])
}

function attributes(values: Record<string, any>) {
  const style = Object.entries(values.style || {})
    .map(([key, value]) => `${key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)}:${value}`).join(';')
  const properties = Object.entries(values)
    .filter(([key, value]) => /^[\w:-]+$/.test(key) && key !== 'className' && key !== 'style' && value !== false && value != null)
    .map(([key, value]) => value === true ? key : `${key}="${encode(String(value))}"`).join(' ')
  return `class="${encode(values.className || '')}"${style ? ` style="${encode(style)}"` : ''}${properties ? ` ${properties}` : ''}`
}

function toHtml(lines: ReturnType<typeof generate>) {
  return lines.map(line => {
    const children = line.children.map(token => (
      `<${token.tagName} ${attributes(token.properties)}>${encode(token.children[0].value)}</${token.tagName}>`
    )).join('')
    return `<${line.tagName} ${attributes(line.properties)}>${children}</${line.tagName}>`
  }).join('\n')
}

describe('composable core export', () => {
  it('returns structured lines and semantic tokens from parse', () => {
    const parsed = parse('const ready = true', javascript)

    expect(parsed.value).toBe('const ready = true')
    expect(parsed.lines).toHaveLength(1)
    expect(parsed.lines[0].index).toBe(0)
    expect(parsed.lines[0].value).toBe('const ready = true')
    expect(parsed.lines[0].tokens[0]).toEqual({
      type: 'keyword',
      value: 'const',
    })
  })

  it('composes a selected preset without the built-in registry API', () => {
    const source = '# note\ndef greet(name):\n  return "Hi " + name'
    expect(render(parse(source, python))).toBe(
      highlight(source, { lang: 'python' })
    )
  })

  it('keeps parser configuration exclusive to core', () => {
    const html = highlight('custom', {
      keywords: new Set(['custom']),
    } as any)

    expect(html).toContain('sh__token--identifier')
    expect(html).not.toContain('sh__token--keyword')
  })

  it('keeps fallback code points intact and preserves unpaired surrogates', () => {
    const source = 'a☃👋🚀𐐨\n\ud800x\udc00'
    expect(tokenize(source).map(([, value]) => value)).toEqual([
      'a', '☃', '👋', '🚀', '𐐨', '\n', '\ud800', 'x', '\udc00',
    ])
  })

  it('retains the JavaScript defaults when no preset is supplied', () => {
    const source = 'const answer = 42'
    expect(tokenize(source).map(([, value]) => value).join('')).toBe(source)
  })

  it('composes JavaScript with JSX as one preset', () => {
    const source = 'const view = <Button aria-label="Save">Save</Button>'
    expect(render(parse(source, javascript))).toBe(
      highlight(source, { lang: 'javascript' })
    )
  })

  it.each([
    ['let a = 1; // note\nconst after = 2', [11]],
    ['// a\r\n/* b */ // c\r\n', [0, 6, 14]],
  ])('passes each JavaScript comment start to onCommentEnd in %j', (code, expected) => {
    const starts = new Set<number>()
    tokenize(code, {
      ...javascript,
      onCommentEnd(prev, curr, _index, _code, start) {
        starts.add(start)
        return curr === '\n' ? 1 : prev + curr === '*/' ? 2 : 0
      },
    })

    expect([...starts]).toEqual(expected)
  })

  it('matches custom JavaScript keywords that hold punctuation', () => {
    expect(tokenize('@a', { ...javascript, keywords: new Set(['@']) })).toEqual([[1, '@'], [0, 'a']])
    expect(tokenize('@a', { ...javascript, typeKeywords: new Set(['@']) })).toEqual([[3, '@'], [0, 'a']])
  })

  it('treats no-break spaces after a dot as spaces', () => {
    expect(tokenize('a. \u00a0 b()', javascript)).toEqual([
      [0, 'a'], [7, '.'], [10, ' '], [10, '\u00a0 '], [4, 'b'], [7, '('], [7, ')'],
    ])
  })

  it('keeps every slash before a self-closing tag ends', () => {
    expect(render(parse('<a.b//>', html)).replace(/<[^>]+>/g, '')).toBe('&lt;a.b//&gt;')
  })

  it('composes TypeScript with TSX as one preset', () => {
    const source = 'interface Props { label: string }\nconst View = (p: Props) => <div>{p.label}</div>'
    expect(render(parse(source, typescript))).toBe(
      highlight(source, { lang: 'typescript' })
    )
  })

  it('lets render mutate lines without changing the parsed result', () => {
    const parsed = parse('first\nsecond')
    const html = render(parsed, {
      markLine(line) {
        if (line.index === 1) {
          line.className += ' selected'
          line.style.fontWeight = 700
          line.properties['data-line'] = 2
        }
      },
    })

    expect(html).toContain('class="sh__line selected"')
    expect(html).toContain('style="font-weight:700"')
    expect(html).toContain('data-line="2"')
    expect(parsed.lines[1].annotations).toEqual([])
  })

  it('renders the same markup as serialized generated nodes', () => {
    const parsed = parse('const view = <Button title="Save">Save</Button>', typescript)
    expect(render(parsed)).toBe(toHtml(generate(parsed)))

    const annotated = parse('const', {
      keywords: new Set(['const']),
      annotateLine(line) {
        line.annotations.push('quoted"annotation')
      },
    })
    expect(render(annotated)).toBe(toHtml(generate(annotated)))

    const options: DisplayOptions = {
      cx: { keyword: 'bold', entity: 'tag' },
      markLine(line) {
        line.properties['data-line'] = line.index + 1
      },
      mark(token) {
        if (token.type === 'string') token.style.fontWeight = 600
      },
    }

    expect(render(parsed, options)).toBe(toHtml(generate(parsed, options)))
  })

  it('preserves escaping and Unicode in the fast renderer', () => {
    const value = Array.from({ length: 128 }, (_, i) => String.fromCharCode(i)).join('')
      + 'é中😀\ud800 &<>"\''
    const parsed = parse(value, { tokenize: () => [[2, value]] })
    expect(render(parsed)).toBe(toHtml(generate(parsed)))
    expect(render(parsed)).toBe(render(parsed, { mark() {} }))
  })

  it('keeps syntax-tree and semantic token types separate', () => {
    const [line] = generate(parse('const ready = true', javascript))

    expect(line.type).toBe('element')
    expect(line.children[0].type).toBe('element')
    expect(line.children[0].tokenType).toBe('keyword')
  })

  it('runs syntax annotation before line and token display hooks', () => {
    const calls: string[] = []
    const parsed = parse('const', {
      keywords: new Set(['const']),
      annotateLine(line) {
        calls.push('annotateLine')
        line.annotations.push('example')
      },
    })

    generate(parsed, {
      cx: { keyword: 'bold' },
      markLine(line) {
        calls.push('markLine')
        expect(line.className).toContain('sh__line--example')
      },
      mark(token) {
        calls.push('mark')
        expect(token.className).toContain('bold')
      },
    })

    expect(calls).toEqual(['annotateLine', 'markLine', 'mark'])
  })
})

describe('CRLF line endings', () => {
  const lines = (code: string, options: Parameters<typeof parse>[1]) =>
    parse(code, options).lines.map(({ value, tokens, annotations }) => ({ value, tokens, annotations }))

  it.each([
    ['javascript', javascript, 'const a = 1 // one\nconst b = <div className="x">{a}</div>\n/* block\ncomment */\n'],
    ['typescript', typescript, 'type A = { name: string }\nconst b: A = { name: `x\ny` }\n'],
    ['python', python, 'def f():  # one\n    return "x"\n'],
    ['css', css, '.a {\n  color: #fff;\n  margin: 0;\n}\n'],
    ['markdown', markdown, '# Title\n\n---\n- item\n'],
    ['rust', rust, 'fn main() {\n    let a = 1;\n}\n'],
  ])('parses %s the same as with LF', (_, options, code) => {
    expect(lines(code.replaceAll('\n', '\r\n'), options)).toEqual(lines(code, options))
  })

  it('keeps tokens lossless', () => {
    const code = 'const a = 1 // one\r\nconst b = "x"\r\n'
    expect(tokenize(code, javascript).map(([, value]) => value).join('')).toBe(code)
  })

  it('does not render carriage returns', () => {
    expect(highlight('const a = 1 // one\r\nconst b = "x"\r\n')).not.toContain('\r')
  })

  it.each([
    ['value\r', 'value\r'],
    ['value\r\r\n', 'value\r'],
    ['// comment\r\r\n', '// comment\r'],
  ])('only removes the carriage return belonging to CRLF in %j', (code, expected) => {
    expect(parse(code, javascript).lines[0].value).toBe(expected)
    expect(parse(code, markdown).lines[0].value).toBe(expected)
  })

  it('only uses sticky word patterns', () => {
    const values = (word: RegExp) => tokenize('x + b-c', { word }).map(([, value]) => value)
    expect(values(/[a-z]+(?:-[a-z]+)*/y)).toEqual(['x', ' ', '+', ' ', 'b-c'])
    expect(values(/[a-z]+(?:-[a-z]+)*/g)).toEqual(['x', ' ', '+', ' ', 'b', '-', 'c'])
    expect(values(/[a-z]+(?:-[a-z]+)*/)).toEqual(['x', ' ', '+', ' ', 'b', '-', 'c'])
  })
})
