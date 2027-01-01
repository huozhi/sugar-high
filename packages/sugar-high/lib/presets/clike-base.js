// @ts-check

/** @param {string | undefined} next */
const slashComment = (next) => next === '/' ? 1 : next === '*' ? 2 : 0

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) => curr === '/' ? slashComment(next) : 0

/** @param {string} curr @param {string | undefined} next */
export const onCommentStartWithHash = (curr, next) =>
  curr === '/' ? slashComment(next) : curr === '#' ? 1 : 0

// The star of the opening `/*` does not belong to the end, so `/*/` is still open.
/** @param {string} prev @param {string} curr @param {number} [index] @param {string} [_code] @param {number} [start] */
export const onCommentEnd = (prev, curr, index, _code, start) =>
  curr === '\n' ? 1 : prev === '*' && curr === '/' && !(index < start + 3) ? 2 : 0

let depth = 0

/**
 * Block comments nest in Rust, Swift, and Kotlin. Count the open ones while the lexer scans.
 * @param {string} prev @param {string} curr @param {number} index @param {string} code @param {number} start
 */
export const onNestedCommentEnd = (prev, curr, index, code, start) => {
  if (prev === '/' && curr === '*') depth = index > start + 1 ? depth + 1 : 1
  const end = onCommentEnd(prev, curr, index, code, start)
  return end > 1 && --depth ? 0 : end
}
