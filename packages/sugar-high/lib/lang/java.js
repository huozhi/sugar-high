// @ts-check
import { onCommentStart, onCommentEnd } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const typeKeywords = /* @__PURE__ */ words('int float void double char long short byte boolean')

export const keywords = /* @__PURE__ */ words('else for if return break while do continue case enum try const switch catch class default throw goto static finally import interface private public volatile protected abstract final new super this implements package assert extends instanceof throws native strictfp synchronized transient')

export { onCommentStart, onCommentEnd }
export { tripleQuoted as onLiteral } from '../presets/strings.js'
