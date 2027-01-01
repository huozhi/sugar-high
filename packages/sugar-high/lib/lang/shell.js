// @ts-check
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return while do in case function readonly select then until export elif local time coproc done esac fi')

export { onCommentEnd } from '../presets/hash-comment-base.js'

// `#` is plain text inside a word or expansion, such as `$#` or `${path##*/}`.
/** @param {string} curr @param {string} _next @param {number} index @param {string} code */
export const onCommentStart = (curr, _next, index, code) =>
  curr === '#' && (!index || /[\s;&|()<>`]/.test(code[index - 1])) ? 1 : 0

export { heredoc as onLiteral } from '../presets/strings.js'
