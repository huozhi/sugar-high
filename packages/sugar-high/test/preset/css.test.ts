import { describe, expect, it } from 'vitest'
import { tokenize } from '../../lib/core.js'
import * as css from '../../lib/lang/css.js'
import { getTokensAsString } from '../testing-utils'

describe('tokenize - css preset', () => {
  it('keeps @rules tokenized and /* */ as comment', () => {
    const input = '@media screen { color: red; } /* note */\n'
    const actual = getTokensAsString(tokenize(input, css))
    expect(actual).toContain('@ => sign')
    expect(actual).toContain('media => identifier')
    expect(actual).toContain('/* note */ => comment')
  })

  it('keeps URL slashes separate from multiline block comments', () => {
    const input = 'a { background: url(https://example.com/a); /* a/b *\n c */ color: red; }'
    const actual = getTokensAsString(tokenize(input, css))
    expect(actual.filter(token => token.endsWith('=> comment'))).toEqual(['/* a/b *\n c */ => comment'])
  })

  it('keeps CSS hex colors together regardless of their first digit', () => {
    const input = 'a { color: #fff; color: #abcd; color: #abcdef; color: #abcdef80; color: #12345678; }'
    const actual = getTokensAsString(tokenize(input, css))

    for (const color of ['#fff', '#abcd', '#abcdef', '#abcdef80', '#12345678']) {
      expect(actual).toContain(`${color} => string`)
    }
  })

  it('does not consume invalid hex lengths or identifier-like hashes', () => {
    const input = 'a { color: #ff; color: #fffff; color: #fffffff; color: #fffffffff; } #face-value {}'
    const actual = tokenize(input, css).map(([, value]) => value)

    for (const value of ['#ff', '#fffff', '#fffffff', '#fffffffff', '#face-value']) {
      expect(actual).not.toContain(value)
    }
  })

  it('classifies declaration names as properties', () => {
    const input = `body {
  background: #000;
  display: none;
  visibility: hidden;
  height: calc(var(--deathDate) - var(--birthDate));
  font-family: "Transylvania";
  opacity: 0;
  --accent-color: #ff79c6;
}`
    const actual = getTokensAsString(tokenize(input, css))

    for (const property of [
      'background',
      'display',
      'visibility',
      'height',
      'font-family',
      'opacity',
      '--accent-color',
    ]) {
      expect(actual).toContain(`${property} => property`)
    }
    expect(actual).toContain('#000 => string')
    expect(actual).toContain('#ff79c6 => string')
  })

  it('recognizes declarations after an unmatched closing brace', () => {
    const actual = getTokensAsString(tokenize('} a { color: red; }', css))
    expect(actual).toContain('color => property')
  })

  it.each(['&:hover', '&amp;:hover'])('resumes declarations after %s', (selector) => {
    const input = `.a { ${selector} { color: blue; } background: red; }`
    const actual = getTokensAsString(tokenize(input, css))

    expect(actual).toContain('color => property')
    expect(actual).toContain('background => property')
    expect(actual).toContain('hover => identifier')
  })

  it('keeps selectors and values distinct from declarations after nested rules', () => {
    const input = `.card {
  @media screen {
    &:active {} button:focus { color: blue; }
    /* theme */ --accent: "a:b";
  }
  background: url(https://example.com/icon.svg) var(--accent);
}
a:hover { display: block; }`
    const actual = getTokensAsString(tokenize(input, css))

    expect(actual).toContain('--accent => property')
    expect(actual).toContain('background => property')
    expect(actual).toContain('display => property')
    expect(actual).toContain('"a:b" => string')
    for (const name of ['active', 'button', 'focus', 'url', 'https', '--accent', 'a', 'hover']) {
      expect(actual).toContain(`${name} => identifier`)
    }
  })

  it('does not classify selectors and custom-property references as properties', () => {
    const input = `a:hover, #dracula {
  color: var(--accent-color);
  &::before { content: ""; }
}`
    const actual = getTokensAsString(tokenize(input, css))

    expect(actual).not.toContain('hover => property')
    expect(actual).not.toContain('dracula => property')
    expect(actual).not.toContain('accent => property')
    expect(actual).toContain('color => property')
    expect(actual).toContain('content => property')
  })

  it('keeps dashed CSS names together outside declarations', () => {
    const input = `.sh-theme--sugar-high, .button-2xl {
  color: var(--theme-muted);
  background: linear-gradient(red, blue);
  -webkit-font-smoothing: antialiased;
}`
    const actual = getTokensAsString(tokenize(input, css))

    expect(actual).toContain('sh-theme--sugar-high => property')
    expect(actual).toContain('button-2xl => property')
    expect(actual).toContain('--theme-muted => identifier')
    expect(actual).toContain('linear-gradient => identifier')
    expect(actual).toContain('-webkit-font-smoothing => property')
  })

  it('keeps minus signs separate from numeric CSS values', () => {
    const input = '.offset-card { margin: -1rem; width: calc(100% - 2px); }'
    const tokens = tokenize(input, css)
    const actual = getTokensAsString(tokens)

    expect(actual).toContain('offset-card => property')
    expect(getTokensAsString(tokenize('.-mx-1 { margin: 0 }', css))).toContain('-mx-1 => property')
    expect(tokens.filter(([, value]) => value === '-')).toHaveLength(2)
    expect(tokens.map(([, value]) => value)).not.toContain('-1rem')
  })

  it('handles trailing hyphens', () => {
    for (const input of ['-', '--', '.button-']) {
      expect(() => tokenize(input, css)).not.toThrow()
    }
  })
})
