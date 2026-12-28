import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import * as typescript from 'sugar-high/lang/typescript'
import { Diff } from '..'
import { Diff as CoreDiff } from '../core'
import { diffLines, parsePatch, type Change } from './model'

/** Rebuild both sides from the changes, so a wrong match cannot go unnoticed. */
function apply(before: string[], after: string[], changes: Change[]) {
  let a = 0
  let b = 0
  for (const change of changes) {
    if (change === '=') expect(before[a]).toBe(after[b])
    if (change !== '+') a++
    if (change !== '-') b++
  }
  expect([a, b]).toEqual([before.length, after.length])
}

function shortestEdit(a: string[], b: string[]) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const above = row[j]
      row[j] = a[i - 1] === b[j - 1] ? diagonal : 1 + Math.min(above, row[j - 1])
      diagonal = above
    }
  }
  return row[b.length]
}

const text = (html: string) =>
  [...html.matchAll(/<span class="(sh__line[^"]*)"[^>]*>(.*?)(?=<span class="sh__line|<\/code>)/gs)].map(
    ([, className, body]) => [
      className.replace(/sh__line(--diff-)?/g, '').trim(),
      body.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&gt;/g, '>').replace(/&lt;/g, '<'),
    ]
  )

describe('diffLines', () => {
  it('lists removed lines before added lines', () => {
    expect(diffLines(['a', 'b', 'c', 'd'], ['a', 'x', 'y', 'd']).join('')).toBe('=--++=')
    expect(diffLines([], ['a']).join('')).toBe('+')
    expect(diffLines(['a'], []).join('')).toBe('-')
    expect(diffLines(['a'], ['a']).join('')).toBe('=')
  })

  it('finds a shortest edit that rebuilds both sides', () => {
    let seed = 7
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    for (let i = 0; i < 2000; i++) {
      const lines = () => Array.from({ length: random(12) }, () => 'abcd'[random(4)])
      const [before, after] = [lines(), lines()]
      const changes = diffLines(before, after)
      apply(before, after, changes)
      expect(changes.filter((change) => change !== '=')).toHaveLength(shortestEdit(before, after))
    }
  })

  it('replaces the whole range when the files have little in common', () => {
    const before = Array.from({ length: 5000 }, (_, i) => `a${i}`)
    const after = Array.from({ length: 5000 }, (_, i) => `b${i}`)
    const changes = diffLines(['same', ...before], ['same', ...after])
    apply(['same', ...before], ['same', ...after], changes)
    expect(changes.lastIndexOf('-')).toBeLessThan(changes.indexOf('+'))
  })
})

describe('parsePatch', () => {
  it('reads hunks and drops the metadata of a single file', () => {
    const hunks = parsePatch(`diff --git a/a.sql b/a.sql
index 1..2 100644
--- a/a.sql
+++ b/a.sql
@@ -3,3 +3,3 @@ select
 one
--- old comment
+++ new comment

@@ -20 +20,2 @@
 last
+more
\\ No newline at end of file
`)
    expect(hunks).toEqual([
      { before: 'one\n-- old comment\n', after: 'one\n++ new comment\n', changes: ['=', '-', '+', '='], beforeStart: 3, afterStart: 3 },
      { before: 'last', after: 'last\nmore', changes: ['=', '+'], beforeStart: 20, afterStart: 20 },
    ])
  })

  it('names each file when a patch covers several', () => {
    const patch = (name: string) => `diff --git a/${name} b/${name}\n--- a/${name}\n+++ b/${name}\n@@ -1 +1 @@\n-a\n+b\n`
    expect(parsePatch(patch('one.ts') + patch('two.ts')).map(({ path }) => path)).toEqual([
      'one.ts', undefined, 'two.ts', undefined,
    ])
  })

  it('ignores the git format-patch signature but keeps the same text inside a hunk', () => {
    const patch = '@@ -1 +1 @@\n-- \n+new\n-- \n2.49.0\n'
    expect(parsePatch(patch)).toMatchObject([
      { before: '- ', after: 'new', changes: ['-', '+'] },
    ])
  })

  it('accepts hunks with missing or wrong counts', () => {
    expect(parsePatch('@@ @@\n-- \n+new')).toMatchObject([{ before: '- ', after: 'new' }])
    expect(parsePatch('@@ @@\n a\n-b\n+c')).toMatchObject([{ before: 'a\nb', after: 'a\nc', beforeStart: undefined }])
    expect(parsePatch('@@ -1,1 +1,1 @@\n a\n-b\n+c')).toMatchObject([{ before: 'a\nb', after: 'a\nc' }])
  })
})

describe('Diff', () => {
  const before = 'export function Avatar() {\n  return <img src="a" />\n}\n'
  const after = 'export function Avatar() {\n  return (\n    <img src="b" />\n  )\n}\n'

  it('keeps language highlighting and shows both line numbers', () => {
    const html = renderToString(<Diff lang="typescript" before={before} after={after} />)
    expect(text(html)).toEqual([
      ['', ' 1  1   export function Avatar() {'],
      ['remove', ' 2    -   return <img src="a" />'.replace(/"/g, '&quot;')],
      ['add', '    2 +   return ('],
      ['add', '    3 +     <img src=&quot;b&quot; />'],
      ['add', '    4 +   )'],
      ['', ' 3  5   }'],
    ])
    expect(html).toContain('class="sh__token--keyword" style="color:var(--sh-keyword)">export</span>')
    expect(html).toContain('class="sh__token--entity" style="color:var(--sh-entity)">img</span>')
  })

  it('marks each displayed token once, including context between edits', () => {
    const seen: string[] = []
    renderToString(
      <Diff before={'a\nb\nc\nd'} after={'x\nb\ny\nd'} mark={token => { seen.push(token.value) }} />
    )
    expect(seen.sort()).toEqual(['a', 'b', 'c', 'd', 'x', 'y'])
  })

  it('highlights each side on its own', () => {
    // An unclosed comment on the removed side must not swallow the added side.
    const html = renderToString(<Diff lang="css" before={'/* open'} after={'a { color: red }'} />)
    expect(html).toMatch(/--diff-add".*sh__token--property[^>]*>color</s)
  })

  it('renders a patch with its own line numbers', () => {
    const html = renderToString(
      <Diff title="a.ts" patch={'--- a/a.ts\n+++ b/a.ts\n@@ -99,2 +99,2 @@\n let a\n-let b\n+let c\n'} />
    )
    expect(text(html)).toEqual([
      ['', ' 99  99   let a'],
      ['remove', '100     - let b'],
      ['add', '    100 + let c'],
    ])
  })

  it('separates hunks and names files only when there are several', () => {
    const rows = (patch: string) => text(renderToString(<Diff lineNumbers={false} patch={patch} />))
    const file = (name: string) => `--- a/${name}\n+++ b/${name}\n@@ -0,0 +1 @@\n+a\n@@ -8,0 +9 @@\n+b\n`
    expect(rows(file('one.ts'))).toEqual([['add', '+ a'], ['hunk', '⋯'], ['add', '+ b']])
    expect(rows(file('one.ts') + file('two.ts'))).toEqual([
      ['hunk', 'one.ts'], ['add', '+ a'], ['hunk', '⋯'], ['add', '+ b'],
      ['hunk', 'two.ts'], ['add', '+ a'], ['hunk', '⋯'], ['add', '+ b'],
    ])
  })

  it('renders the same from the core entry and can hide line numbers', () => {
    expect(renderToString(<CoreDiff lang={typescript} before={before} after={after} />)).toBe(
      renderToString(<Diff lang="typescript" before={before} after={after} />)
    )
    const html = renderToString(<Diff lineNumbers={false} before="a" after="b" />)
    expect(text(html)).toEqual([['remove', '- a'], ['add', '+ b']])
  })

  it('gives a zero padding a unit, so the gutter keeps its width', () => {
    const padding = (value?: string) =>
      renderToString(<Diff before="a" after="b" padding={value} />).match(/--sh-padding:([^;"]*)/)?.[1]
    expect([padding(), padding('0'), padding('8px')]).toEqual(['1rem', '0px', '8px'])
  })

  it('renders new, deleted, blank, and unchanged content', () => {
    const rows = (a: string, b: string) => text(renderToString(<Diff lineNumbers={false} before={a} after={b} />))
    expect(rows('', 'a\n\nb\n')).toEqual([['add', '+ a'], ['add', '+ '], ['add', '+ b']])
    expect(rows('a\n', '')).toEqual([['remove', '- a']])
    expect(rows('a\r\nb', 'a\nb\n')).toEqual([['', '  a'], ['', '  b']])
    expect(rows('', '\n')).toEqual([['add', '+ ']])
    expect(rows('\r\n', '')).toEqual([['remove', '- ']])
    expect(rows('\n', '\n')).toEqual([['', '  ']])
    expect(rows('', '')).toEqual([])
  })
})
