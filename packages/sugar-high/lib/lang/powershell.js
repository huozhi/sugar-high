// @ts-check
export const caseInsensitive = true
export const keywords = new Set(['begin','break','catch','class','continue','data','define','do','dynamicparam','else','elseif','end','enum','exit','filter','finally','for','foreach','from','function','if','in','param','process','return','switch','throw','trap','try','until','using','while'])

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) =>
  curr === '#' ? 1 : curr === '<' && next === '#' ? 2 : 0

/** @param {string} prev @param {string} curr @param {number} [index] @param {string} [_code] @param {number} [start] */
export const onCommentEnd = (prev, curr, index, _code, start) =>
  curr === '\n' ? 1 : prev === '#' && curr === '>' && !(index < start + 3) ? 2 : 0
