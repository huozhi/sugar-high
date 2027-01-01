// @ts-check
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else in case default and null or as from not end is union when where on select set then with add by delete into join all alter asc between check column constraint create cross database desc distinct drop exists foreign full group having index inner insert key left like limit offset order outer primary references right table unique update values view')

export const typeKeywords = /* @__PURE__ */ words('int float double char boolean decimal time bigint binary bit blob date datetime integer interval json numeric real smallint text timestamp uuid varchar')

export const caseInsensitive = true

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) =>
  curr === '-' && next === '-' ? 1 : curr === '/' && next === '*' ? 2 : 0

export { onCommentEnd } from '../presets/clike-base.js'
