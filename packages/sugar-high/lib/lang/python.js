// @ts-check
import { tripleQuoted } from '../presets/strings.js'

export const keywords = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif',
  'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda',
  'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
])

export { onCommentStart, onCommentEnd } from '../presets/hash-comment-base.js'

export const onLiteral = tripleQuoted
