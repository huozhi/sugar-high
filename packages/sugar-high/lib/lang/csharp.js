// @ts-check
import { literal } from '../presets/strings.js'
import { onCommentEnd, onCommentStart } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while do continue in case enum try const switch catch class default null struct throw as goto static finally from interface private public volatile extern is protected when where yield abstract async await new on operator override readonly select set this with foreach get global init internal let namespace out sizeof using virtual explicit into join ref required sealed typeof unsafe base checked delegate event fixed implicit lock orderby params partial record remove stackalloc unchecked value')

export const typeKeywords = /* @__PURE__ */ words('int float void bool double char long short byte object string uint decimal dynamic nint nuint sbyte ulong ushort')

export { onCommentEnd, onCommentStart }

// Raw `"""` strings close at a run of the same length; verbatim `@"` strings escape `"` as `""`.
export const onLiteral = literal('$@"', /\$*("{3,})[\s\S]*?(?:\1|$)/, /\$*@\$*"(?:""|[^"])*"?/)
