// @ts-check

import { onCommentEnd, onCommentStart } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('false true null')
export const keys = ':'
// JSONC is treated as the comment-tolerant JSON dialect rather than a separate language.
export { onCommentEnd, onCommentStart }
