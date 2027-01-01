// @ts-check
import { onCommentEnd, onCommentStart } from './shell.js'
import { words } from '../presets/words.js'

export const caseInsensitive = true
export const keywords = /* @__PURE__ */ words('from add arg cmd copy entrypoint env expose healthcheck label maintainer onbuild run shell stopsignal user volume workdir')
export { onCommentEnd, onCommentStart }
