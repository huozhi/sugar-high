import { describe, expect, it } from 'vitest'
import type { LanguageName } from '../..'
import * as core from '../../lib/core.js'
import { languages } from '../../lib/lang.js'
import { getTokensAsString } from '../testing-utils'

const tokenize = (code, { lang }) =>
  core.tokenize(code, languages.find(({ id }) => id === lang)?.config)

const cases: Array<[LanguageName, string, string, string]> = [
  ['kotlin', 'data class User(val name: String)', 'data => keyword', 'String => class'],
  ['swift', 'struct User { let name: String }', 'struct => keyword', 'String => class'],
  ['php', '<?php readonly class User {}', 'readonly => keyword', 'class => keyword'],
  ['toml', 'enabled = true # rollout', 'true => keyword', '# rollout => comment'],
  ['powershell', 'FUNCTION Start-App { # run\n}', 'FUNCTION => keyword', '# run => comment'],
  ['dockerfile', 'FROM node\nRUN npm install', 'FROM => keyword', 'RUN => keyword'],
  ['graphql', 'type User { id: ID! }', 'type => keyword', 'ID => class'],
  ['hcl', 'enabled = true # rollout', 'true => keyword', '# rollout => comment'],
  ['zig', 'const answer: u32 = 42; // result', 'const => keyword', 'u32 => class'],
  ['lua', 'local left = total - used -- status', 'local => keyword', '-- status => comment'],
  ['elixir', 'defmodule App do # main', 'defmodule => keyword', '# main => comment'],
]

describe('second-wave language presets', () => {
  it.each(cases)('highlights %s', (lang, source, first, second) => {
    const actual = getTokensAsString(tokenize(source, { lang }))
    expect(actual).toContain(first)
    expect(actual).toContain(second)
  })

  it.each(['php', 'hcl'] as const)('distinguishes division and all three comment forms in %s', (lang) => {
    const source = 'a/b # hash\n// line\n/* block\ncomment */ x'
    const actual = getTokensAsString(tokenize(source, { lang }))
    expect(actual.filter(token => token.endsWith('=> comment'))).toEqual([
      '# hash => comment', '// line => comment', '/* block\ncomment */ => comment',
    ])
  })

  it('keeps PHP attributes out of comments', () => {
    const source = "#[Route('/api', methods: ['GET'])] # note\n#[\n  Required,\n]\nfunction run() {} #note"
    const actual = getTokensAsString(tokenize(source, { lang: 'php' }))
    expect(actual).toContain('Route => class')
    expect(actual).toContain("'/api' => string")
    expect(actual.filter(token => token.endsWith('=> comment'))).toEqual(['# note => comment', '#note => comment'])
  })

  it('highlights TOML bare and quoted keys', () => {
    const actual = getTokensAsString(tokenize('name = "web"\n"quoted key" = 1\n[server]\nport = 8080', {
      lang: 'toml',
    }))
    expect(actual).toContain('name => property')
    expect(actual).toContain('"quoted key" => property')
    expect(actual).toContain('port => property')
    expect(actual).toContain('"web" => string')
    expect(actual).toContain('server => identifier')
  })

  it('keeps hyphenated TOML keys together', () => {
    const code = '[my-tool.lint-rules]\ndefault-features = false\nrust-version="1.80"\nday = 2027-01-01\nmin = -1e-5'
    const actual = getTokensAsString(tokenize(code, { lang: 'toml' }))
    expect(actual).toContain('my-tool => identifier')
    expect(actual).toContain('lint-rules => property')
    expect(actual).toContain('default-features => property')
    expect(actual).toContain('rust-version => property')
    expect(actual).toContain('2027-01-01 => class')
    expect(actual).toContain('1e-5 => class')
  })

  it('highlights HCL blocks and attribute names', () => {
    const actual = getTokensAsString(tokenize([
      'resource "aws_instance" "web" {',
      '  ami   = var.ami # image',
      '  count = var.n == 1 ? 2 : 0',
      '  tags  = { Name = "web" }',
      '  ids   = [for k, v in var.map : k => v.id if v.id != ""]',
      '}',
    ].join('\n'), { lang: 'hcl' }))
    expect(actual).toContain('resource => keyword')
    expect(actual).toContain('ami => property')
    expect(actual).toContain('count => property')
    expect(actual).toContain('Name => property')
    expect(actual).toContain('ids => property')
    expect(actual).toContain('n => property')
    expect(actual).toContain('k => identifier')
    expect(actual).not.toContain('k => property')
    expect(actual).not.toContain('v => property')
  })

  it('keeps PowerShell block comments open across lines until #>', () => {
    const actual = getTokensAsString(tokenize('<# a > b\n# note #>\nfunction Test {}', {
      lang: 'powershell',
    }))
    expect(actual).toContain('<# a > b\n# note #> => comment')
  })

  it('supports Lua long comments and strings', () => {
    const actual = getTokensAsString(tokenize('--[=[ ignore ]] until ]=]\nlocal value = [==[text]==]', {
      lang: 'lua',
    }))
    expect(actual).toContain('--[=[ ignore ]] until ]=] => comment')
    expect(actual).toContain('[==[text]==] => string')
  })

  it('does not classify Lua concatenation operands as properties', () => {
    const actual = getTokensAsString(
      tokenize('local message = "hello " .. name\nlocal value = user.name', { lang: 'lua' })
    )
    expect(actual).toContain('name => identifier')
    expect(actual).toContain('name => property')
  })

  it('distinguishes Zig division from line comments', () => {
    const actual = getTokensAsString(tokenize('a / b // ratio\nnext', { lang: 'zig' }))
    expect(actual).toContain('// ratio => comment')
  })

  it('supports Zig multiline string lines', () => {
    const actual = getTokensAsString(tokenize('const text =\n    \\\\first line\n    \\\\second line;', {
      lang: 'zig',
    }))
    expect(actual).toContain('\\\\first line => string')
    expect(actual).toContain('\\\\second line; => string')
  })

  it('supports Elixir atoms, sigils, heredocs, and character literals', () => {
    const source = [
      '@doc """',
      'Says "hi".',
      '"""',
      '@spec run(t) :: {:ok, String.t()}',
      'def run!(opts), do: [empty?: Enum.empty?(opts), q: ?", h: ?#, re: ~r/#\\d+/i]',
    ].join('\n')
    const actual = getTokensAsString(tokenize(source, { lang: 'elixir' }))
    expect(actual).toContain('"""\nSays "hi".\n""" => string')
    expect(actual).toContain(':ok => string')
    expect(actual).toContain('run! => identifier')
    expect(actual).toContain('empty? => property')
    expect(actual).toContain('?" => string')
    expect(actual).toContain('?# => string')
    expect(actual).toContain('~r/#\\d+/i => string')
    expect(actual).not.toContain('=> comment')
  })
})
