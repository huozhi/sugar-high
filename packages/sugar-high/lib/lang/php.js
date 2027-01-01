// @ts-check
import { onCommentEnd, onCommentStartWithHash } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while do continue case enum try const switch catch class default and null or throw as goto static finally from interface private public protected var yield abstract final fn function new readonly elseif foreach global implements namespace use exit extends instanceof match require trait xor array callable clone declare echo empty enddeclare endfor endforeach endif endswitch endwhile eval include include_once insteadof isset list print require_once unset')
export const typeKeywords = /* @__PURE__ */ words('int float void bool object string iterable mixed never')
export { onCommentEnd }

// `#[` opens an attribute, such as `#[Route('/')]`.
/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) => next === '[' ? 0 : onCommentStartWithHash(curr, next)

export { heredoc as onLiteral } from '../presets/strings.js'
