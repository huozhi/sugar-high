// @ts-check
import { onCommentEnd, onCommentStart } from '../presets/hash-comment-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('enum interface union on type implements directive extend fragment input mutation query repeatable scalar schema subscription')
export const typeKeywords = /* @__PURE__ */ words('Float Int String Boolean ID')
export { onCommentEnd, onCommentStart }
export { tripleQuoted as onLiteral } from '../presets/strings.js'
