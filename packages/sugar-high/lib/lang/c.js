// @ts-check
import { onCommentStart, onCommentEnd } from '../presets/clike-base.js'
import { onLiteral, word } from '../presets/c-preprocessor.js'
import { words } from '../presets/words.js'

export const typeKeywords = /* @__PURE__ */ words('int float void double char long short signed unsigned _Bool _Complex _Imaginary')

export const keywords = /* @__PURE__ */ words('else for if return break while do continue case enum const switch default struct goto static volatile extern union inline sizeof auto register restrict typedef _Alignas _Alignof _Atomic _Generic _Noreturn _Static_assert _Thread_local')

export { onCommentStart, onCommentEnd, onLiteral, word }
