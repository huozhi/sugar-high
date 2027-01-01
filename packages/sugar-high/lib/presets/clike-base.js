// @ts-check

/** @param {string | undefined} next */
const slashComment = (next) => next === '/' ? 1 : next === '*' ? 2 : 0

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) => curr === '/' ? slashComment(next) : 0

/** @param {string} curr @param {string | undefined} next */
export const onCommentStartWithHash = (curr, next) =>
  curr === '/' ? slashComment(next) : curr === '#' ? 1 : 0

// The opening `/*` does not share its star with the end, so `/*/` is still open.
/** @param {string} prev @param {string} curr @param {number} [index] @param {string} [_code] @param {number} [start] */
export const onCommentEnd = (prev, curr, index, _code, start) =>
  curr === '\n' ? 1 : prev === '*' && curr === '/' && !(index < start + 3) ? 2 : 0

let depth = 0
let lastDelimiter = 0

/**
 * Block comments nest in Rust, Swift, and Kotlin. The lexer calls this for each character of a
 * comment, so the open ones are counted on the way instead of scanning the comment again.
 * @param {string} prev @param {string} curr @param {number} index @param {string} _code @param {number} start
 */
export const onNestedCommentEnd = (prev, curr, index, _code, start) => {
  if (curr === '\n') return 1
  if (index === start + 1) {
    depth = 1
    lastDelimiter = index
  } else if (index > lastDelimiter + 1) {
    const change = prev === '/' && curr === '*' ? 1 : prev === '*' && curr === '/' ? -1 : 0
    if (change) lastDelimiter = index
    depth += change
    if (change < 0 && !depth) return 2
  }
  return 0
}
