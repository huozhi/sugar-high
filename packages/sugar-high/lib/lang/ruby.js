// @ts-check
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while do in case class and or not end when yield nil super then until def self alias begin module rescue unless BEGIN END __ENCODING__ __FILE__ __LINE__ defined elsif ensure next redo retry undef')

/** @param {number} index @param {string} code */
function isBlockCommentStart(index, code) {
  if (index > 0 && code[index - 1] !== '\n') return false
  return /^=begin(?:\s|$)/.test(code.slice(index))
}

/**
 * @param {string} curr
 * @param {string} _next
 * @param {number} index
 * @param {string} code
 */
export function onCommentStart(curr, _next, index, code) {
  if (curr === '#') return 1
  if (curr === '=' && isBlockCommentStart(index, code)) return 2
  return 0
}

/**
 * @param {string} _prev
 * @param {string} curr
 * @param {number} index
 * @param {string} code
 */
export function onCommentEnd(_prev, curr, index, code) {
  if (curr !== '\n') return 0

  const lineStart = code.lastIndexOf('\n', index - 1) + 1
  const line = code.slice(lineStart, index)
  if (/^=end(?:\s|$)/.test(line)) return 2
  return 1
}

export { heredoc as onLiteral } from '../presets/strings.js'
