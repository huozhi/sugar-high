// @ts-check

export const keywords = new Set([
  'false', 'False', 'FALSE', 'no', 'No', 'NO', 'null', 'Null', 'NULL',
  'off', 'Off', 'OFF', 'on', 'On', 'ON', 'true', 'True', 'TRUE', 'yes', 'Yes', 'YES',
])

export const keys = ':'

// Join hyphenated words only before a key separator. The segment limit keeps long dashed scalars linear.
// Plain scalars keep apostrophes inside the word, such as `don't` or `users'`.
export const word = /[\p{L}\p{N}_$]+(?:-[\p{L}\p{N}_$]+){1,15}(?=[^\S\r\n]*:(?:\s|$))|[\p{L}\p{N}_$]+(?:'[\p{L}\p{N}_$]*)*/uy

export { onCommentEnd } from '../presets/hash-comment-base.js'

// `#` is plain text inside a scalar, such as `https://example.com/#top`.
/** @param {string} curr @param {string} _next @param {number} index @param {string} code */
export const onCommentStart = (curr, _next, index, code) =>
  curr === '#' && (!index || /\s/.test(code[index - 1])) ? 1 : 0
