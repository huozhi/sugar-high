import { describe, expect, it } from 'vitest'
import { tokenize } from '../lib/core.js'
import * as typescript from '../lib/lang/typescript.js'
import { getTokensAsString } from './testing-utils'

describe('TypeScript generics surrounded by JSX', () => {
  it.each([
    ['const identity = <T,>(value: T) => value;', ['T => class', 'value => identifier']],
    ['const identity = <T extends { id: string }>(value: T) => value;', ['extends => keyword', 'string => keyword', 'value => identifier']],
    ['const values: Map<string, Array<number>> = new Map();', ['Map => class', 'string => keyword', 'Array => class', 'number => keyword']],
    ['const n = <number>value; // count\nconst html = "<p></p>";', ['number => keyword', 'value => identifier', '// count => comment']],
    ['const xs = <Array<number>>values; // items', ['Array => class', 'values => identifier', '// items => comment']],
    ['const n = <number>obj.value; // count', ['number => keyword', 'obj => identifier', '// count => comment']],
    ['const n = <number>getValue(); /* count */', ['getValue => identifier', '/* count */ => comment']],
    ['const n = <number>value //count', ['value => identifier', '//count => comment']],
    ['const n = <number>value; // count\nconst s = "</number>";', ['number => keyword', '// count => comment', '</number> => string']],
    ['const link = <p>Visit; https://example.org?q=1</ p>;', ['p => entity', 'Visit; https://example.org?q=1 => jsxliterals']],
    ['const link = <p>Visit; <b>https://example.org</b></p>;', ['Visit; => jsxliterals', 'https://example.org => jsxliterals']],
    ['<div>{identity<string>(value)}</div>', ['identity => identifier', 'string => keyword', 'value => identifier']],
    ['<Select<Item> value={selected} />', ['Select => entity', 'Item => class', 'value => property', 'selected => identifier']],
    ['<Widget render={<T,>(value: T) => value} />', ['render => property', 'T => class', 'value => identifier']],
    ['<div>{identity<"a>b">(value)}</div>', ['" => string', 'a>b => string', 'value => identifier']],
    ['const identity = <T extends (value: string) => number>(value: T) => value;', ['extends => keyword', 'string => keyword', 'number => keyword']],
    ['const identity = <T extends { id: string; active: boolean }>(value: T) => value;', ['string => keyword', 'boolean => keyword', 'value => identifier']],
    ['type User = z.infer<typeof schema>;', ['infer => identifier', 'typeof => keyword', 'schema => identifier']],
    ['type User = z.infer <typeof schema>;', ['infer => identifier', 'typeof => keyword', 'schema => identifier']],
    ['let user: z.infer<typeof schema> | undefined;', ['infer => identifier', 'typeof => keyword', 'undefined => keyword']],
    ['api?.delete<User>(id);', ['delete => identifier', 'User => class', 'id => identifier']],
    ['if (a.type <b) c();', ['a => identifier', 'b => identifier', 'c => identifier']],
    ['if (a.size <b) c();', ['size => property', 'b => identifier', 'c => identifier']],
    ['const f = function <T>(value: T) { return value; };', ['function => keyword', 'T => class', 'value => identifier']],
    ['type F = { <K extends keyof S>(key: K): void };', ['K => class', 'extends => keyword', 'keyof => keyword', 'key => identifier']],
    ['type F = { <K, V>(key: K): V };', ['K => class', 'V => class', 'key => identifier']],
    ['return <Box extends={value} />;', ['Box => entity', 'extends => property', 'value => identifier']],
    ['return <Box extends />;', ['Box => entity']],
    ['a < b; c > d;', ['a => identifier', 'b => identifier', 'c => identifier', 'd => identifier']],
    ['const checks = [a < b, <T,>(value: T) => value];', ['a => identifier', 'T => class', 'value => identifier']],
  ])('keeps type syntax in JavaScript mode: %s', (snippet, expected) => {
    const input = snippet + '\nconst after = 1;'
    const tokens = tokenize(input, typescript)
    const actual = getTokensAsString(tokens)
    expect(tokens.map(([, value]) => value).join('')).toBe(input)
    for (const token of expected) expect(actual).toContain(token)
    expect(actual.slice(-5)).toEqual([
      'const => keyword', 'after => identifier', '= => sign', '1 => class', '; => sign',
    ])
  })
})
