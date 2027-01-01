// @ts-check
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('for if false true in null data module locals output provider resource terraform variable')
export const keys = '='
export { onCommentStartWithHash as onCommentStart, onCommentEnd } from '../presets/clike-base.js'
export { heredoc as onLiteral } from '../presets/strings.js'
