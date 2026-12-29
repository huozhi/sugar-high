// @ts-check
import { onCommentAfter, onCommentEnd } from '../presets/hash-comment-base.js'

export const keywords = new Set([
  'case', 'coproc', 'do', 'done', 'elif', 'else', 'esac', 'export', 'fi', 'for',
  'function', 'if', 'in', 'local', 'readonly', 'return', 'select', 'then', 'time',
  'until', 'while',
])

export { onCommentEnd }

// `#` is plain text inside a word or expansion, such as `$#` or `${path##*/}`.
export const onCommentStart = onCommentAfter(/[\s;&|()<>`]/)
