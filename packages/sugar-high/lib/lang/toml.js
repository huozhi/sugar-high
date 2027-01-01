// @ts-check
import { onCommentEnd, onCommentStart } from '../presets/hash-comment-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('false true')
export const keys = '='

// Outside of strings, a hyphen only joins the parts of a key, a table name, a date, or a number such as `1e-5`.
export const word = /\w+(?:-+\w+)*/y

export { onCommentEnd, onCommentStart }
export { tripleQuoted as onLiteral } from '../presets/strings.js'
