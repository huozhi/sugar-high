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

  it('ignores line ranges beyond the code block without expanding them', () => {
    const block = highlight()(tree('js', '{2-4,9007199254740992-9007199254740993}', 'one\ntwo\nthree'))
    const lines = block.children[0].children[0].children

    expect(lines[0].properties.className).not.toContain('sh__line--highlighted')
    expect(lines[1].properties.className).toContain('sh__line--highlighted')
    expect(lines[2].properties.className).toContain('sh__line--highlighted')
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
