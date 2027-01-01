// @ts-check

/** A name in backticks may be a keyword, or a whole sentence in Kotlin tests. */
export const quotedName = /`[^`\r\n]+`/y

/**
 * Build an `onLiteral` hook that matches `patterns` at a token starting with one of `starts`.
 * Other quotes fall through to the default `"` and `'` strings. A pattern with back-references
 * must come first so its groups keep their numbers; an unclosed string runs to the end of the code.
 * @param {string} starts
 * @param {...RegExp} patterns
 */
export const literal = (starts, ...patterns) => {
  const pattern = new RegExp(patterns.map((p) => p.source).join('|'), 'y')
  /** @param {string} curr @param {number} index @param {string} code */
  return (curr, index, code) => {
    if (!starts.includes(curr)) return 0
    pattern.lastIndex = index
    return pattern.test(code) ? pattern.lastIndex - index : 0
  }
}

const triple = /* @__PURE__ */ literal('"\'', /("""|''')(?:\\[\s\S]?|[^\\])*?(?:\1|$)/)

/**
 * An `onLiteral` hook for triple-quoted strings with backslash escapes, such as Python docstrings
 * and Java text blocks. They may hold single quotes of the same kind.
 * @param {string} curr @param {number} index @param {string} code
 */
export function tripleQuoted(curr, index, code) {
  return (curr === '"' || curr === "'") && code[index + 1] === curr && code[index + 2] === curr
    ? triple(curr, index, code) : 0
}
