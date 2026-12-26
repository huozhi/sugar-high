import { describe, expect, it } from 'vitest'
import { parse } from 'sugar-high/core'
import * as typescript from '../lib/lang/typescript.js'

const properties = (code: string) => parse(code, typescript).lines
  .flatMap(({ tokens }) => tokens.filter(({ type }) => type === 'property').map(({ value }) => value))

describe('member keys', () => {
  it.each([
    [`ansi(code, { lang: 'x' })`, ['lang']],
    [`const a = { name: 1, 'quoted': 2, short, method() {}, fn: () => 1, [key]: 3 }`, ['name', 'fn']],
    ['const a = { type: 1, Accept: 2, // note\n  in: 3 }', ['type', 'Accept', 'in']],
    ['const { b: c, d } = value', ['b']],
    ['const { default: main } = value; f({ x: 1, default: 2 })', ['default', 'x', 'default']],
    ['f`${{ a: 1 }}`', ['a']],
    [`const el = <Code style={{ color: 'red' }}>a: b {x}</Code>`, ['style', 'color']],
    ['interface A {\n  name: string\n  age?: number\n  readonly id: X\n}', ['name', 'age', 'id']],
    ['class C { private size: number = 1; x!: T }', ['size', 'x']],
    ['type A = Promise<{ a: string }>', ['a']],
  ])('marks keys in %s', (code, expected) => {
    expect(properties(code)).toEqual(expected)
  })

  it.each([
    '{ const t = ok ? yes : no }',
    '{x=a?b:c}',
    '{ x = ok ?\n  yes:\n  no }',
    '{ x = ok ? a +\n  b: c }',
    '{ function f(x: string, y?: number): void {} }',
    '{ const a: B = c }',
    'type A = { [k: string]: T }',
    'switch (a) { case b: c; default: d }',
    'switch (a) { default: b }',
    '{\n  outer: for (;;) {} }',
  ])('leaves other colons alone in %s', code => {
    expect(properties(code)).toEqual([])
  })
})
