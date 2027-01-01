// @ts-check
import { heredoc } from '../presets/strings.js'

export const keywords = new Set([
  'case', 'coproc', 'do', 'done', 'elif', 'else', 'esac', 'export', 'fi', 'for',
  'function', 'if', 'in', 'local', 'readonly', 'return', 'select', 'then', 'time',
  'until', 'while',
])

export { onCommentEnd } from '../presets/hash-comment-base.js'

// `#` is plain text inside a word or expansion, such as `$#` or `${path##*/}`.
/** @param {string} curr @param {string} _next @param {number} index @param {string} code */
export const onCommentStart = (curr, _next, index, code) =>
  curr === '#' && (!index || /[\s;&|()<>`]/.test(code[index - 1])) ? 1 : 0

// `<<EOF` or `<<-'EOF'`, but not the here string `<<<`.
export const onLiteral = heredoc(/(?:^|[^<])<<-?\s*["'\\]?([a-z_][\w-]*)/i)
