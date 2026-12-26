import { describe, expect, it } from 'vitest'
import { parse } from 'sugar-high/core'
import * as typescript from '../lib/lang/typescript.js'

const typesOf = (code: string, word: string) => parse(code, typescript).lines
  .flatMap(({ tokens }) => tokens.filter(({ value }) => value === word).map(({ type }) => type))

describe('names that match keywords', () => {
  it.each([
    [`const a = { type: 'module', name: 1 }`, 'type'],
    [`const a = { name: 1, // note\n  in: 3 }`, 'in'],
    ['const { default: main } = value', 'default'],
    ['f({ x: 1, default: 2 })', 'default'],
    ['interface A {\n  name: string\n  type?: number\n}', 'type'],
    ['interface A { readonly type: X }', 'type'],
    ['class C { private type: number = 1 }', 'type'],
    ['let a: Promise<{ type: X }>', 'type'],
    ['<A style={{ in: 1 }} />', 'in'],
    ['function f(type: X, b: Y) {}', 'type'],
    ['(a: X, type?: Y) => a', 'type'],
  ])('uses the text color in %s', (code, word) => {
    expect(typesOf(code, word)).toEqual(['identifier'])
  })

  it.each([
    ['{ const t = ok ? this : no }', 'this'],
    ['function f(this: Window) {}', 'this'],
    ['{ x = ok ?\n  undefined:\n  no }', 'undefined'],
    ['switch (a) { case undefined: c }', 'undefined'],
    ['switch (a) { default: b }', 'default'],
    ['switch (a) {\n  case 1: b;\n  default: c\n}', 'default'],
  ])('keeps the keyword in %s', (code, word) => {
    expect(typesOf(code, word)).toEqual(['keyword'])
  })

  it('leaves other keys unchanged', () => {
    const code = `const a = { foo: 1, "bar": 2 }; a.baz; <A qux={1} />`
    expect(['foo', 'bar', 'baz', 'qux'].map(word => typesOf(code, word)[0]))
      .toEqual(['identifier', 'string', 'property', 'property'])
  })
})
