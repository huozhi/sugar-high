// @ts-check
export const keywords = new Set([
  'data', 'false', 'for', 'if', 'in', 'locals', 'module', 'null', 'output', 'provider', 'resource',
  'terraform', 'true', 'variable',
])
export const keys = '='
export { onCommentStartWithHash as onCommentStart, onCommentEnd } from '../presets/clike-base.js'
export { heredoc as onLiteral } from '../presets/strings.js'
