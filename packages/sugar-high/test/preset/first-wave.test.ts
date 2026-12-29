import { describe, expect, it } from 'vitest'
import { highlight } from '../..'
import * as core from '../../lib/core.js'
import { lang, languages } from '../../lib/lang.js'
import * as markdown from '../../lib/lang/markdown.js'
import { getTokensAsString } from '../testing-utils'

const tokenize = (code, { lang }) =>
  core.tokenize(code, languages.find(({ id }) => id === lang)?.config)

describe('first-wave language presets', () => {
  it('highlights the canonical shell language and hash comments', () => {
    const actual = getTokensAsString(tokenize('if test -f file; then # found\n  echo yes\nfi', {
      lang: 'shell',
    }))
    expect(actual).toContain('if => keyword')
    expect(actual).toContain('then => keyword')
    expect(actual).toContain('# found => comment')
    expect(actual).toContain('fi => keyword')
  })

  it.each(['shell', 'sh', 'bash'])('preserves parameter hashes in %s', (name) => {
    const options = { lang: lang(name) }
    const count = getTokensAsString(tokenize('if [ $# -eq 0 ]; then echo usage; fi', options))
    expect(count).toContain('then => keyword')
    expect(count).toContain('fi => keyword')
    expect(count.filter(token => token.endsWith('=> comment'))).toEqual([])

    const length = getTokensAsString(tokenize('echo ${#items[@]} # length', options))
    expect(length.filter(token => token.endsWith('=> comment'))).toEqual(['# length => comment'])
  })

  it('distinguishes shell comments from quoted hashes and parameter expansions', () => {
    const code = [
      '#!/bin/sh',
      '# standalone',
      'echo "#" # trailing',
      'echo ${#name}',
      'echo $#',
    ].join('\n')
    const actual = getTokensAsString(tokenize(code, { lang: 'shell' }))
    expect(actual).toContain('"#" => string')
    expect(actual.filter(token => token.endsWith('=> comment'))).toEqual([
      '#!/bin/sh => comment',
      '# standalone => comment',
      '# trailing => comment',
    ])
  })

  it.each([
    ['shell', 'echo ${path##*/} ${1#v} $((16#ff)) a#b # note'],
    ['shell', 'git show HEAD;# note'],
    ['dockerfile', 'RUN echo ${path##*/} # note'],
    ['yaml', 'url: https://example.com/#top # note'],
    ['yaml', 'channel: a#b\t# note'],
  ])('starts %s comments only outside of words: %s', (lang, code) => {
    const actual = getTokensAsString(tokenize(code, { lang }))
    expect(actual.filter(token => token.endsWith('=> comment'))).toEqual(['# note => comment'])
  })

  it('highlights C++ keywords and built-in types', () => {
    const actual = getTokensAsString(tokenize('template <typename T> class Box { public: T value; };', {
      lang: 'cpp',
    }))
    expect(actual).toContain('template => keyword')
    expect(actual).toContain('typename => keyword')
    expect(actual).toContain('class => keyword')
    expect(actual).toContain('public => keyword')
  })

  it('highlights C# keywords and built-in types', () => {
    const actual = getTokensAsString(tokenize('public record User(string Name);', {
      lang: 'csharp',
    }))
    expect(actual).toContain('public => keyword')
    expect(actual).toContain('record => keyword')
    expect(actual).toContain('string => class')
  })

  it('highlights SQL keywords and comments', () => {
    const source = 'SELECT a/b - c FROM users -- enabled\nWHERE active = true /* block\ncomment */;'
    const actual = getTokensAsString(tokenize(source, { lang: 'sql' }))
    expect(actual).toContain('SELECT => keyword')
    expect(actual).toContain('FROM => keyword')
    expect(actual).toContain('WHERE => keyword')
    expect(actual).toContain('/* block\ncomment */ => comment')
    expect(actual).toContain('-- enabled => comment')
  })

  it('highlights HTML tags, attributes, comments, and embedded blocks', () => {
    const actual = getTokensAsString(tokenize('<!-- note -->\n<section aria-label="Hi">Hello</section>\n<script>const ready = true</script>\n<style>.card { color: red; }</style>', {
      lang: 'html',
    }))
    expect(actual).toContain('<!-- note --> => comment')
    expect(actual).toContain('section => entity')
    expect(actual).toContain('aria-label => property')
    expect(actual).toContain('const => keyword')
    expect(actual).toContain('color => property')
  })

  it.each(['vue', 'svelte'])('uses HTML highlighting for %s templates', (lang) => {
    const actual = getTokensAsString(tokenize('<Component title="Hello">content</Component>', { lang }))
    expect(actual).toContain('Component => entity')
    expect(actual).toContain('title => property')
    expect(actual).toContain('Hello => string')
  })

  it.each(['vue', 'svelte'])('uses embedded language highlighting for %s blocks', (lang) => {
    const actual = getTokensAsString(tokenize('<script>import { ref } from \'vue\'</script><style>.counter { color: red; }</style>', { lang }))
    expect(actual).toContain('import => keyword')
    expect(actual).toContain('ref => identifier')
    expect(actual).toContain('color => property')
  })

  it('highlights embedded style blocks like standalone CSS', () => {
    const style = '@media screen { .card { color: #0d6efd; } }'
    const embedded = core.tokenize(`<style>${style}</style>`, languages.find(({ id }) => id === 'html')?.config)
    const standalone = core.tokenize(style, languages.find(({ id }) => id === 'css')?.config)

    expect(embedded.slice(3, -3)).toEqual(standalone)
    expect(getTokensAsString(embedded)).toContain('#0d6efd => string')
  })

  it('does not treat script-like text in HTML comments or attributes as embedded code', () => {
    const actual = getTokensAsString(tokenize('<!-- <script>const fake = true</script> -->\n<div title="<script>const fake = true</script>">real</div>', {
      lang: 'html',
    }))
    expect(actual).not.toContain('const => keyword')
  })

  it.each(['html', 'vue', 'svelte'])('keeps %s script and style colors while code streams in', (lang) => {
    const types = (code: string) => tokenize(code, { lang })
      .flatMap(([type, value]) => Array.from(value, () => type))
    for (const body of ['<script>\nconst a = "x"\nlet b = 1\n', '<style>\n.a { color: red; }\n']) {
      const tag = body.slice(1, body.indexOf('>'))
      const complete = types(`${body}</${tag}>`).slice(0, body.length)
      for (const partial of ['', '<', '</', `</${tag.slice(0, 3)}`, `</${tag}`]) {
        expect(types(body + partial).slice(0, body.length)).toEqual(complete)
      }
    }
  })

  it('does not treat markup after a self-closing Vue block as script', () => {
    const input = '<script src="./app.ts" />\n<template><p>const a</p></template>'
    expect(getTokensAsString(tokenize(input, { lang: 'vue' }))).toContain('const a => jsxliterals')
  })

  it('highlights YAML values and hash comments', () => {
    const actual = getTokensAsString(tokenize('enabled: true # rollout\nmissing: null', {
      lang: 'yaml',
    }))
    expect(actual).toContain('true => keyword')
    expect(actual).toContain('# rollout => comment')
    expect(actual).toContain('null => keyword')
  })

  it('adds semantic line classes to Markdown', () => {
    const html = highlight('# Title\n- one\n> quote', { lang: 'markdown' })
    expect(html).toContain('sh__line sh__line--markdown-heading')
    expect(html).toContain('sh__line sh__line--markdown-list')
    expect(html).toContain('sh__line sh__line--markdown-quote')
  })

  it('only styles the heading after a Markdown code fence', () => {
    const input = '~~~sh\n# comment\n~~~\n# Title'
    const parsed = core.parse(input, markdown)
    expect(parsed.lines[1].annotations).toEqual([])
    expect(parsed.lines[3].annotations).toEqual(['markdown-heading'])

    const html = core.render(parsed)
    const lines = html.split('\n')
    expect(lines[1]).toMatch(/^<span class="sh__line">/)
    expect(lines[3]).toContain('sh__line--markdown-heading')
    expect(highlight(input, { lang: 'markdown' })).toBe(html)
  })

  it('keeps shell, diff and JSX lines plain across Markdown fences', () => {
    const input = [
      '```sh', '# install', '```',
      '- use `code`', '```diff', '- old', '+ new', '```',
      '~~~tsx', '>', '1. item', '~~~', '> quote',
    ].join('\r\n')
    const { lines } = core.parse(input, markdown)
    const fence = ['markdown-fence']
    expect(lines.map(line => line.annotations)).toEqual([
      fence, [], fence,
      ['markdown-list'], fence, [], [], fence,
      [], [], [], [], ['markdown-quote'],
    ])
    expect(lines[9].tokens).toEqual([{ type: 'identifier', value: '>' }])
  })

  it.each(['```', '~~~'])('respects the length and container of %s fences', (marker) => {
    const long = marker + marker[0]
    const input = [
      `>${long}`, `> ${marker}`, `> ${long} text`, '> # comment', `> ${long}`, '> outside',
    ].join('\n')
    const { lines } = core.parse(input, markdown)
    expect(lines.map(line => line.annotations)).toEqual([
      ['markdown-quote'], ['markdown-quote'], ['markdown-quote'],
      ['markdown-quote'], ['markdown-quote'], ['markdown-quote'],
    ])
    // Only the matching delimiter closes the fence, so the lines before it stay code.
    expect(lines[3].tokens).toContainEqual({ type: 'identifier', value: ' # comment' })
  })

  it.each(['```', '~~~'])('keeps quoted %s examples inside the outer fence', (marker) => {
    for (const prefix of ['', '> ']) {
      const example = [marker + 'md', '> ' + marker + 'sh', '> # x', '> ' + marker, marker]
      const input = example.map(line => prefix + line).join('\n') + '\n# Title'
      const parsed = core.parse(input, markdown)
      const annotations = prefix ? ['markdown-quote'] : []
      expect(parsed.lines.slice(1, 4).map(line => line.annotations))
        .toEqual([annotations, annotations, annotations])
      expect(parsed.lines[3].tokens).not.toContainEqual({ type: 'sign', value: marker })
      expect(parsed.lines[5].annotations).toEqual(['markdown-heading'])
      expect(highlight(input, { lang: 'markdown' })).toBe(core.render(parsed))
    }
  })

  it.each(['```', '~~~'])('ends an unclosed %s fence with its block quote', (marker) => {
    const input = `> ${marker}sh\n> # install\n\n# Title\n- item`
    const parsed = core.parse(input, markdown)
    expect(parsed.lines.slice(1).map(line => line.annotations)).toEqual([
      ['markdown-quote'], [], ['markdown-heading'], ['markdown-list'],
    ])
    expect(parsed.lines[3].tokens).toContainEqual({ type: 'sign', value: '#' })
    expect(parsed.lines[4].tokens).toContainEqual({ type: 'sign', value: '-' })
    const html = core.render(parsed)
    expect(html).toContain('sh__line--markdown-heading')
    expect(html).toContain('sh__line--markdown-list')
    expect(highlight(input, { lang: 'markdown' })).toBe(html)
  })

  it('processes the first line outside a nested quoted fence at its new depth', () => {
    const input = '>> ~~~sh\n>> # install\n> outside\n```sh\n# code\n```\n# Title'
    const { lines } = core.parse(input, markdown)
    expect(lines.map(line => line.annotations)).toEqual([
      ['markdown-quote'], ['markdown-quote'], ['markdown-quote'],
      ['markdown-fence'], [], ['markdown-fence'], ['markdown-heading'],
    ])
  })

  it('styles nested list markers but not indented code in a fence', () => {
    const nested = core.parse('- a\n    - b\n        1. c', markdown)
    expect(nested.lines.map(line => line.annotations)).toEqual([
      ['markdown-list'], ['markdown-list'], ['markdown-list'],
    ])
    expect(nested.lines[1].tokens[1]).toEqual({ type: 'sign', value: '-' })
    const yaml = core.parse('```yaml\nsteps:\n    - uses: x\n```', markdown)
    expect(yaml.lines[2].annotations).toEqual([])
  })

  it('isolates unclosed Markdown fences between parses', () => {
    for (const marker of ['~~~', '```']) {
      const open = core.parse(marker + '\n# comment\n- item\n> code', markdown)
      expect(open.lines.slice(1).map(line => line.annotations)).toEqual([[], [], []])
      const prose = core.parse('# Title\nUse ```code``` here\n- item', markdown)
      expect(prose.lines.map(line => line.annotations)).toEqual([
        ['markdown-heading'], [], ['markdown-list'],
      ])
    }
  })

  it('keeps a leading inline code span from opening a Markdown fence', () => {
    const input = '```a `` b``` is inline code.\n\n# Title\n- item\n> quote'
    const { lines } = core.parse(input, markdown)
    expect(lines.map(line => line.annotations)).toEqual([
      [], [], ['markdown-heading'], ['markdown-list'], ['markdown-quote'],
    ])
    expect(lines[0].tokens.filter(token => token.type === 'sign').map(token => token.value))
      .toEqual(['```', '```'])
  })

  it('highlights Markdown syntax without coloring prose or fenced code', () => {
    const input = `# Bunchee

> **Zero-config** bundler with \`exports\`.
>
> \`\`\`sh
> npm install --save-dev
> \`\`\`

---

- Read the docs.`
    const actual = tokenize(input, { lang: 'markdown' })
    const signs = actual
      .filter(([type]) => core.SugarHigh.TokenTypes[type] === 'sign')
      .map(([, value]) => value)
    const contentTypes = actual
      .filter(([type]) => core.SugarHigh.TokenTypes[type] !== 'sign')
      .map(([type]) => core.SugarHigh.TokenTypes[type])

    expect(signs).toEqual([
      '#', '>', '**', '**', '`', '`', '>', '>', '```', '>', '>', '```', '---', '-',
    ])
    expect(new Set(contentTypes)).toEqual(new Set(['identifier']))
    expect(actual.map(([, value]) => value).join('')).toBe(input)
  })
})
