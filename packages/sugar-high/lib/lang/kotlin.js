// @ts-check
import { literal } from '../presets/strings.js'
import { onCommentEnd, onCommentStart } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while do continue in enum try const catch class null throw as finally import interface private public is protected var when where operator override set this data get init internal object out package by infix noinline open sealed suspend typealias companion constructor fun lateinit reified tailrec val vararg')
export const typeKeywords = /* @__PURE__ */ words('Float Int String Any Boolean Double Byte Char Long Nothing Short Unit')
export { onCommentEnd, onCommentStart }

// Raw `"""` strings have no escapes.
export const onLiteral = literal('"', /"""[\s\S]*?(?:"""|$)/)
export { quotedName as word } from '../presets/strings.js'
