// @ts-check
import { literal } from '../presets/strings.js'
import { onCommentStart, onCommentEnd } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const typeKeywords = /* @__PURE__ */ words('int bool byte string uint error complex128 complex64 float32 float64 int16 int32 int64 int8 rune uint16 uint32 uint64 uint8 uintptr')

export const keywords = /* @__PURE__ */ words('else for if return break continue case const switch default struct goto import interface var select type defer package fallthrough func chan go map range')

export { onCommentStart, onCommentEnd }

// Raw strings in backticks have no escapes and may span lines.
export const onLiteral = literal('`', /`[^`]*`?/)
