import { describe, expect, it } from 'vitest'
import { tokenize } from '../../lib/core.js'
import * as yaml from '../../lib/lang/yaml.js'
import { getTokensAsString } from '../testing-utils'

describe('tokenize - yaml preset', () => {
  it('keeps hyphenated keys together and separates list markers and scalar words', () => {
    const code = 'runs-on: ubuntu-latest\napp-name: api\n- uses-cache: true\n部署-v2-区域 : on'
    expect(getTokensAsString(tokenize(code, yaml))).toEqual([
      'runs-on => property', ': => sign', 'ubuntu => identifier', '- => sign', 'latest => identifier',
      'app-name => property', ': => sign', 'api => identifier',
      '- => sign', 'uses-cache => property', ': => sign', 'true => keyword',
      '部署-v2-区域 => property', ': => sign', 'on => keyword',
    ])
  })

  it('preserves document markers, negative numbers, comments and URL hostnames', () => {
    const code = '---\ncount: -42 # runs-on: false\nurl: https://my-host:80'
    expect(getTokensAsString(tokenize(code, yaml))).toEqual([
      '- => sign', '- => sign', '- => sign',
      'count => property', ': => sign', '- => sign', '42 => class', '# runs-on: false => comment',
      'url => property', ': => sign', 'https => identifier', ': => sign', '/ => sign', '/ => sign',
      'my => identifier', '- => sign', 'host => identifier', ': => sign', '80 => class',
    ])
  })

  it('keeps apostrophes inside plain scalars from opening a string', () => {
    const actual = getTokensAsString(tokenize("message: don't stop\nnext: value\nowner: users' list\n", yaml))
    expect(actual).toContain("don't => identifier")
    expect(actual).toContain("users' => identifier")
    expect(actual).toContain('next => property')
    expect(actual).toContain('value => identifier')
    expect(actual.some(token => token.endsWith(' => string'))).toBe(false)
  })

  it('highlights plain keys as properties', () => {
    const actual = getTokensAsString(tokenize('name: web\nports:\n  - 80\nurl: http://host:80\n', yaml))
    expect(actual).toContain('name => property')
    expect(actual).toContain('ports => property')
    expect(actual).toContain('web => identifier')
    expect(actual).toContain('host => identifier')
  })

  it('highlights single-quoted scalars and escaped quotes', () => {
    const actual = getTokensAsString(tokenize("'key': 'value'\nlist: ['a', 'b']\nescaped: 'it''s'\nif: ${{ os == 'linux' }}\n", yaml))
    expect(actual).toContain("'key' => property")
    expect(actual).toContain("'value' => string")
    expect(actual).toContain("'a' => string")
    expect(actual).toContain("'it' => string")
    expect(actual).toContain("'s' => string")
    expect(actual).toContain("'linux' => string")
  })
})
