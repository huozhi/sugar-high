// @ts-check
import { onCommentEnd, onCommentStart } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while do continue in case enum try switch catch class default struct throw as static import private public is var where final nil operator override set super defer get init internal let self dynamic fallthrough func infix inout open repeat required throws typealias associatedtype convenience deinit didSet extension fileprivate guard indirect lazy mutating nonmutating precedencegroup protocol rethrows some subscript unowned weak willSet')
export const typeKeywords = /* @__PURE__ */ words('Float Int String Any Double Bool Character Never UInt Void')
export { onCommentEnd, onCommentStart }
export { tripleQuoted as onLiteral } from '../presets/strings.js'
export { quotedName as word } from '../presets/strings.js'
