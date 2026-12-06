// @ts-check
// String literal patterns for `onLiteral`. A pattern with back-references must come first in
// `literal()` so its groups keep their numbers. An unclosed string runs to the end of the code.
// Loops are unrolled (`a*(?:\\.a*)*`) so each character is matched one way, without backtracking.

/** `"""` with backslash escapes, such as Python, Java, Swift, and GraphQL. */
export const tripleQuoted = /"""[^\\"]*(?:(?:\\[\s\S]|"(?!""))[^\\"]*)*(?:"""|\\?$)/

/**
 * Build an `onLiteral` hook that matches `patterns` at a token starting with one of `starts`.
 * Other quotes fall through to the default `"` and `'` strings.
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
