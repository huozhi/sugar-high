// @ts-check
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break while continue in try class and or as finally from import not is yield async await with def global assert elif raise del except lambda nonlocal pass')

export { onCommentStart, onCommentEnd } from '../presets/hash-comment-base.js'
export { tripleQuoted as onLiteral } from '../presets/strings.js'
