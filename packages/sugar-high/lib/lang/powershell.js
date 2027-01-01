// @ts-check
import { words } from '../presets/words.js'

export const caseInsensitive = true
export const keywords = /* @__PURE__ */ words('else for if return break while do continue in enum try switch catch class throw finally from end function until data elseif foreach using begin exit define dynamicparam filter param process trap')

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) =>
  curr === '#' ? 1 : curr === '<' && next === '#' ? 2 : 0

/** @param {string} prev @param {string} curr */
export const onCommentEnd = (prev, curr) =>
  curr === '\n' ? 1 : prev === '#' && curr === '>' ? 2 : 0
