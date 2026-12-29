// @ts-check

/** @param {string} currentChar */
export const onCommentStart = (currentChar) => currentChar === '#' ? 1 : 0

/**
 * For languages where `#` inside a word is plain text, a comment starts the code or follows a match of `before`.
 * @param {RegExp} before
 */
export const onCommentAfter = (before) =>
  /** @param {string} curr @param {string} _next @param {number} index @param {string} code */
  (curr, _next, index, code) => curr === '#' && (!index || before.test(code[index - 1])) ? 1 : 0

/** @param {string} _prevChar @param {string} currChar */
export const onCommentEnd = (_prevChar, currChar) => currChar === '\n' ? 1 : 0
