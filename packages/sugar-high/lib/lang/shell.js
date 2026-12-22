// @ts-check
export const keywords = new Set([
  'case', 'coproc', 'do', 'done', 'elif', 'else', 'esac', 'export', 'fi', 'for',
  'function', 'if', 'in', 'local', 'readonly', 'return', 'select', 'then', 'time',
  'until', 'while',
])

export { onCommentEnd } from '../presets/hash-comment-base.js'

/** @param {string} curr @param {string} _next @param {number} index @param {string} code */
export const onCommentStart = (curr, _next, index, code) =>
  curr === '#' && code[index - 1] !== '$' && !code.endsWith('${', index) ? 1 : 0
