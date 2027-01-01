// @ts-check
import { onCommentEnd, onCommentStart } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while do continue in enum try const struct as static extern where yield abstract async await final fn override super type let self use virtual match pub ref trait typeof unsafe Self become box crate dyn impl loop macro mod move mut priv unsized')

// An apostrophe never opens a string: it starts a char literal (`'z'`, `'"'`, `'\n'`), a lifetime (`'a`), or stands alone.
export const word = /'(?:\\.[^'\n]*'?|[^\\'\n]'|\w+'?)?/uy

export { onCommentEnd, onCommentStart }
