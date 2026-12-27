import { describe, expect, it, vi } from 'vitest'
import remarkSugarHigh, { highlight } from '.'

const tree = (lang = 'javascript', meta?: string, value = 'const ready = true') => ({
  type: 'root',
  children: [{ type: 'code', lang, meta, value }],
})

describe('@sugar-high/remark', () => {
  it('exports the plugin as both default and highlight', () => {
    expect(remarkSugarHigh).toBe(highlight)
  })

  it('normalizes fence aliases and highlights selected lines', () => {
    const output = highlight()(tree('bash', '{2}', 'echo one\necho two'))
    const pre = output.children[0]
    const code = pre.children[0]

    expect(pre.properties.className).toBe('sh-lang--shell')
    expect(code.properties['data-sh-language']).toBe('shell')
    expect(code.children[1].properties.className).toContain('sh__line--highlighted')
  })

  it.each([
    ['{2-4,9007199254740992-9007199254740993}', [2, 3]],
    ['{2-1000000000}', [2, 3]],
    ['{2-9007199254740992}', [2, 3]],
    ['{0-2}', [1, 2]],
    ['{5-8}', []],
    ['{3-1}', []],
    ['{1-2,2-3}', [1, 2, 3]],
    ['{0,2,9007199254740992}', [2]],
  ])('highlights only lines in the block for %s', (meta, expected) => {
    const block = highlight()(tree('js', meta, 'one\ntwo\nthree'))
    const lines = block.children[0].children[0].children
    const highlighted = lines.flatMap((line, index) =>
      line.properties.className.includes('sh__line--highlighted') ? [index + 1] : []
    )
    expect(highlighted).toEqual(expected)
  })

  it.each([
    ['c++', 'cpp'],
    ['C#', 'csharp'],
    ['.ts', 'typescript'],
    ['js{1}', 'javascript'],
    ['custom-lang', 'custom-lang'],
  ])('resolves %s as %s', (fence, language) => {
    const pre = highlight()(tree(fence)).children[0]
    expect(pre.properties.className).toBe(`sh-lang--${language}`)
    expect(pre.children[0].properties['data-sh-language']).toBe(language)
  })

  it('renders empty code blocks with or without text children', () => {
    for (const input of [
      tree('js', undefined, ''),
      { type: 'root', children: [{ type: 'element', tagName: 'code', children: [] }] },
    ]) {
      const pre = highlight()(input).children[0]
      expect(pre.data.hChildren[0].data.hChildren).toEqual([])
    }
  })

  it('composes semantic annotations and display hooks', () => {
    const mark = vi.fn((token) => {
      if (token.type === 'sign') token.properties['data-sign'] = true
    })
    const markLine = vi.fn((line) => {
      if (line.annotations.includes('diff-add')) line.className += ' added'
    })
    const output = highlight({ cx: { sign: 'punctuation' }, mark, markLine })(
      tree('diff', undefined, '+ added')
    )
    const line = output.children[0].children[0].children[0]

    expect(line.properties.className).toBe('sh__line sh__line--diff-add added')
    expect(line.children[0].properties.className).toContain('punctuation')
    expect(line.children[0].properties['data-sign']).toBe(true)
    expect(mark).toHaveBeenCalled()
    expect(markLine).toHaveBeenCalled()
  })

  it('serializes generated line styles for HTML output', () => {
    const output = highlight({
      markLine(line) {
        line.style.backgroundColor = '#fff8c5'
      },
    })(tree())
    const line = output.children[0].children[0].children[0]

    expect(line.properties.style).toBe('background-color:#fff8c5;')
  })
})
