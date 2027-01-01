// @ts-check
import { heredoc } from '../presets/strings.js'

export const keywords = new Set([
  'data', 'false', 'for', 'if', 'in', 'locals', 'module', 'null', 'output', 'provider', 'resource',
  'terraform', 'true', 'variable',
])
export const keys = '='
export { onCommentStartWithHash as onCommentStart, onCommentEnd } from '../presets/clike-base.js'

export const onLiteral = heredoc(/<<-?([a-z_][\w-]*)/i)
