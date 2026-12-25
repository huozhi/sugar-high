// @ts-check
export const keywords = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif',
  'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda',
  'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
])

export { onCommentStart, onCommentEnd } from '../presets/hash-comment-base.js'

/** @param {string} curr @param {number} index @param {string} code */
export function onLiteral(curr, index, code) {
  if (curr !== '"' && curr !== "'") return 0
  if (code[index + 1] !== curr || code[index + 2] !== curr) return 0

  for (let i = index + 3; i < code.length; i++) {
    if (code[i] === '\\') i++
    else if (code[i] === curr && code[i + 1] === curr && code[i + 2] === curr) return i + 3 - index
  }
  return code.length - index
}
