import { describe, expect, it } from 'vitest'
import { tokenize } from '../lib/core.js'
import * as javascript from '../lib/lang/javascript.js'
import * as typescript from '../lib/lang/typescript.js'
import * as html from '../lib/lang/html.js'
import { getTokensAsString } from './testing-utils'

describe('JSX fragment recovery', () => {
  it.each([
    ['<></>', []],
    ['<>hello</>', ['hello => jsxliterals']],
    ['<><p>https://example.org</p>/* text */</>', ['https://example.org => jsxliterals', '/* text */ => jsxliterals']],
    ['<><><span>{value}</span></></>', ['span => entity', 'value => identifier']],
    ['<><A /><B />{result.value}</>', ['A => entity', 'B => entity', 'result => identifier', 'value => property']],
    ['<><span>inner</span> tail</>', ['inner => jsxliterals', 'tail => jsxliterals']],
    ['<div><>fragment</> tail</div>', ['fragment => jsxliterals', 'tail => jsxliterals']],
    ['<>before <><A />{value}</> after</>', ['before => jsxliterals', 'value => identifier', 'after => jsxliterals']],
    ['<>literal `backticks` and "quotes"</>', ['literal `backticks` and "quotes" => jsxliterals']],
    ['<div>{ready && <><span>hello</span></>}</div>', ['ready => identifier', 'hello => jsxliterals']],
    ['<Panel header={<><Title>{heading}</Title></>} disabled />', ['header => property', 'heading => identifier', 'disabled => property']],
    ['<div title="<> </>">{"<> </>"}</div>', ['<> </> => string']],
    ['<Panel><Button icon=<Icon />>Open</Button></Panel>', ['Panel => entity', 'Button => entity', 'icon => property', 'Icon => entity', 'Open => jsxliterals']],
    ['<Button icon=<Icon /> disabled />', ['icon => property', 'Icon => entity', 'disabled => property']],
    ['<Panel>{/<div>/.test(input) && <Thing />}</Panel>', ['/<div>/ => string', 'test => identifier', 'input => identifier', 'Thing => entity']],
    ['<Panel render={<Button />}>{/<div>/.test(input) && <Thing />}</Panel>', ['/<div>/ => string', 'Thing => entity']],
    ['<Input pattern={/<b>/.source} total={count / 2} />', ['/<b>/ => string', 'total => property']],
    ['if (count < limit) console.log(`Threshold > ${limit}`);', ['count => identifier', 'limit => identifier', 'Threshold > => string']],
    ['const notes = <p title="Status">(Details) {items.map((item) => item.name)}</p>;', ['p => entity', 'title => property', '(Details) => jsxliterals', 'item => identifier']],
    ['<><div title={`hello ${user.name}`} /></>', ['hello => string', 'user => identifier', 'name => property']],
  ])('restores JavaScript after %s', (snippet, expected) => {
    const input = snippet + '\nconst after = 1;'
    const tokens = tokenize(input, javascript)
    const actual = getTokensAsString(tokens)
    expect(tokens.map(([, value]) => value).join('')).toBe(input)
    for (const token of expected) expect(actual).toContain(token)
    expect(actual.slice(-5)).toEqual([
      'const => keyword', 'after => identifier', '= => sign', '1 => class', '; => sign',
    ])
  })
})

describe('JSX open tags without `>`', () => {
  it.each([
    ['<input value={x}</div>', ['input => entity', '</ => sign', 'div => entity']],
    ['x = <a href="/"</a>', ['href => property', '</ => sign', 'a => entity']],
  ])('keeps the text of %s and restores JavaScript after it', (snippet, expected) => {
    const input = snippet + '\nconst after = 1;'
    const tokens = tokenize(input, javascript)
    const actual = getTokensAsString(tokens)
    expect(tokens.map(([, value]) => value).join('')).toBe(input)
    for (const token of expected) expect(actual).toContain(token)
    expect(actual.slice(-5)).toEqual([
      'const => keyword', 'after => identifier', '= => sign', '1 => class', '; => sign',
    ])
  })
})

describe('comments in JSX text', () => {
  it('keeps URLs in TSX text', () => {
    const opening = 'const link = <p>https://example.org'
    expect(getTokensAsString(tokenize(opening, typescript))).toContain('https://example.org => jsxliterals')
    const input = 'const link = <p>Visit; https://example.org</p>;\nconst after = 1;'
    const tokens = tokenize(input, typescript)
    expect(tokens.map(([, value]) => value).join('')).toBe(input)
    expect(getTokensAsString(tokens).slice(-10)).toEqual([
      'Visit; https://example.org => jsxliterals', '</ => sign', 'p => entity', '> => sign', '; => sign',
      'const => keyword', 'after => identifier', '= => sign', '1 => class', '; => sign',
    ])
  })

  it('preserves quoted attributes and comments in expressions and plain JavaScript', () => {
    const input = '<p title="https://example.org">{/* note */}{value // line\n}</p>; // plain\n/* block */'
    const tokens = tokenize(input, javascript)
    expect(tokens.map(([, value]) => value).join('')).toBe(input)
    const actual = getTokensAsString(tokens)
    expect(actual).toContain('https://example.org => string')
    expect(actual.filter(token => token.endsWith(' => comment'))).toEqual([
      '/* note */ => comment', '// line => comment', '// plain => comment', '/* block */ => comment',
    ])
  })

  it('honors HTML and custom comment hooks in text', () => {
    const custom = {
      ...javascript,
      onCommentStart: (curr, next) => curr === '/' && next === '/',
      onCommentEnd: (_, curr) => curr === '!',
    }
    expect(getTokensAsString(tokenize('<p><!-- note --></p>', html))).toContain('<!-- note --> => comment')
    expect(getTokensAsString(tokenize('<p>text//note!</p>', custom))).toContain('//note! => comment')
  })
})
