import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { generate, parse } from 'sugar-high/core'
import * as diff from 'sugar-high/lang/diff'
import * as python from 'sugar-high/lang/python'
import { Code as DefaultCode, type CodeProps } from './code'
import { Code, Highlight } from './core'

describe('core Code', () => {
  it.each([
    ['', python],
    ['def hello():\r\n    return "<&>"\n\n', python],
    ['+ added\n- removed\n unchanged', diff],
  ] as const)('matches generated lines and markup for %j', (code, lang) => {
    const expected = generate(parse(code, lang)).map(({ children, ...line }) => ({
      ...line,
      tokens: children.map(({ children, ...token }) => ({
        ...token,
        value: children[0].value,
      })),
    }))
    let result: unknown
    renderToString(
      <Highlight code={code} lang={lang} render={({ lines }) => {
        result = lines
        return null
      }} />
    )
    expect(result).toStrictEqual(expected)

    const props: CodeProps = {
      lang: lang === diff ? 'diff' : 'python',
      children: code,
      lineNumbers: true,
      highlightLines: [1],
    }
    expect(renderToString(<DefaultCode {...props} />)).toBe(
      renderToString(<DefaultCode {...props} mark={() => {}} />)
    )
  })

  it('keeps token and line hook mutations in the headless output', () => {
    const calls: string[] = []
    renderToString(
      <Highlight
        code="hello"
        cx={{ identifier: 'custom' }}
        markLine={(line) => {
          calls.push('line')
          line.className += ' active'
        }}
        mark={(token) => {
          calls.push('token')
          token.value = 'changed'
          token.style.color = 'red'
        }}
        render={({ lines }) => {
          expect(lines[0].properties.className).toBe('sh__line active')
          expect(lines[0].tokens[0]).toMatchObject({
            value: 'changed',
            properties: { className: 'sh__token--identifier custom', style: { color: 'red' } },
          })
          return null
        }}
      />
    )
    expect(calls).toEqual(['line', 'token'])
  })

  it('renders an imported language configuration on the server', () => {
    const html = renderToString(
      <Code lang={python}>{'def hello(): # greeting'}</Code>
    )

    expect(html).toContain('sh__token--keyword')
    expect(html).toContain('sh__token--comment')
  })

  it('provides generated lines and tokens to custom server markup', () => {
    const html = renderToString(
      <Highlight
        code={'def hello(): # greeting'}
        lang={python}
        mark={(token) => {
          if (token.type === 'comment') token.properties['data-note'] = 'greeting'
        }}
        markLine={(line) => {
          line.properties['data-line'] = line.index + 1
        }}
        render={({ lines }) => (
          <ol>
            {lines.map((line, index) => (
              <li key={index} {...line.properties}>
                {line.tokens.map((token, tokenIndex) => (
                  <b
                    key={tokenIndex}
                    {...token.properties}
                    data-token-type={token.tokenType}
                  >
                    {token.value}
                  </b>
                ))}
              </li>
            ))}
          </ol>
        )}
      />
    )

    expect(html).toContain('<ol>')
    expect(html).toContain('data-line="1"')
    expect(html).toContain('data-token-type="keyword"')
    expect(html).toContain('data-note="greeting"')
  })

  it('renders a JavaScript theme without choosing the color scheme in React', () => {
    const html = renderToString(
      <Code
        theme={{
          light: {
            background: '#ffffff',
            foreground: '#111111',
            keyword: '#aa0000',
          },
          dark: {
            background: '#111111',
            foreground: '#eeeeee',
            keyword: '#ff7777',
          },
        }}
      >
        {'const answer = 42'}
      </Code>
    )

    expect(html).toContain('background-color:light-dark(#ffffff, #111111)')
    expect(html).toContain('--sh-keyword:light-dark(#aa0000, #ff7777)')
    expect(html).not.toContain('color-scheme:')
  })
})
