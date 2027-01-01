// @ts-check
// Comment hooks return 0 = none; 1 = line comment, ends at a newline; 2 = block comment, ends at `*/`.

/** @param {string | undefined} next */
const slashComment = (next) => next === '/' ? 1 : next === '*' ? 2 : 0

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) => curr === '/' ? slashComment(next) : 0

/** @param {string} curr @param {string | undefined} next */
export const onCommentStartWithHash = (curr, next) =>
  curr === '/' ? slashComment(next) : curr === '#' ? 1 : 0

/** @param {string} prev @param {string} curr */
export const onCommentEnd = (prev, curr) =>
  curr === '\n' ? 1 : prev === '*' && curr === '/' ? 2 : 0
