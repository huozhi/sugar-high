// @ts-check

import {
  assemble, generate, render, SugarHigh, T_BREAK, T_CLASS, T_COMMENT, T_IDENTIFIER,
  T_KEYWORD, T_PROPERTY, T_SIGN, T_SPACE, T_STRING,
} from './shared.js'

const signs = new Set('+-*/%=!&|^~?:.,;()[]{}<>#@\\'.split(''))
const noComment = () => 0

/** @param {string} value */
const isWord = (value) => {
  const c = value.charCodeAt(0)
  return c < 128
    ? c >= 97 && c <= 122 || c >= 65 && c <= 90 || c >= 48 && c <= 57 || c === 95 || c === 36
    : /[\p{L}\p{N}\p{M}]/u.test(value)
}
// Any other character, with the marks that belong to it, such as an emoji and its variation selector.
const symbol = /.\p{M}*/suy
/** @param {number} c */
const isDigitCode = (c) => c >= 48 && c <= 57
/** @param {string} code @param {number} index */
const isInlineSpace = (code, index) => {
  const c = code.charCodeAt(index)
  return c < 128 ? c === 32 || c === 9 || c === 11 || c === 12 : /\s/.test(code[index])
}

/** @param {string} value */
const isUpperStart = (value) => {
  const c = value.charCodeAt(0)
  return c < 128 ? c >= 65 && c <= 90 : /^\p{Lu}/u.test(value)
}

/**
 * A key is followed by its separator; a bare `key:` also needs space after it, unlike `http://`.
 * @param {string} code @param {number} index @param {string} sign @param {boolean} [bare]
 */
function isKey(code, index, sign, bare) {
  while (isInlineSpace(code, index)) index++
  const next = code[index + 1]
  return code[index] === sign && (sign === '=' ? !'=>'.includes(next) : !bare || !next || /\s/.test(next))
}

/**
 * General-purpose lexer for keyword, string, comment, and punctuation based languages.
 * Complex language presets may supply `tokenize` to replace this stage.
 * @param {string} code
 * @param {HighlightOptions | undefined} options
 * @returns {Array<[number, string]>}
 */
function tokenize(code, options) {
  if (typeof options?.tokenize === 'function') return options.tokenize(code, options)

  const keywords = options?.keywords || new Set()
  const typeKeywords = options?.typeKeywords || new Set()
  const onCommentStart = options?.onCommentStart || noComment
  const onCommentEnd = options?.onCommentEnd || noComment
  // Only a sticky pattern matches at the cursor; others would search ahead or never advance.
  const word = options?.word?.sticky ? options.word : undefined
  const normalize = options?.caseInsensitive
    ? (value) => value.toLowerCase()
    : (value) => value
  /** @type {Array<[number, string]>} */
  const tokens = []
  let lastSignificant = ''

  /** @param {number} type @param {string} value */
  function append(type, value) {
    if (!value) return
    tokens.push([type, value])
    if (type !== T_SPACE && type !== T_BREAK) lastSignificant = value
  }

  for (let i = 0; i < code.length;) {
    const curr = code[i]
    const next = code[i + 1]

    // 0 = none; 1 = line comment; 2 = block comment. It ends where `onCommentEnd` returns the same number.
    const commentType = onCommentStart(curr, next, i, code)
    if (commentType) {
      const start = i
      // The two characters that open a block comment do not close it, as in `/*/`.
      i += commentType === 2 ? 3 : 1
      while (i < code.length && onCommentEnd(code[i - 1], code[i], i, code, start) != commentType) i++
      append(T_COMMENT, code.slice(start, ++i))
      continue
    }

    const literalLength = options?.onLiteral?.(curr, i, code)
    if (literalLength) {
      append(T_STRING, code.slice(i, i + literalLength))
      i += literalLength
      continue
    }

    if (curr === '\n' || (curr === '\r' && next === '\n')) {
      const lineBreak = curr === '\r' ? '\r\n' : curr
      append(T_BREAK, lineBreak)
      i += lineBreak.length
      continue
    }

    if (isInlineSpace(code, i)) {
      const start = i++
      while (i < code.length && isInlineSpace(code, i)) i++
      append(T_SPACE, code.slice(start, i))
      continue
    }

    // A preset word pattern runs before strings, so it can claim apostrophes such as Rust `'a`.
    if (word) word.lastIndex = i
    const wordEnd = word?.test(code) ? word.lastIndex : 0

    if (!wordEnd && (curr === '"' || curr === "'")) {
      const quote = curr
      const start = i++
      while (i < code.length) {
        if (code[i] === '\\') {
          i++
        } else if (code[i] === quote) {
          i++
          break
        }
        i++
      }
      const value = code.slice(start, i)
      append(options?.keys && isKey(code, i, options.keys) ? T_PROPERTY : T_STRING, value)
      continue
    }

    // `.5` is a number, unlike the `.0` in `pair.0` or `next()?.0`.
    const isDigit = isDigitCode(code.charCodeAt(i))
    const isNumber = isDigit || curr === '.' && isDigitCode(code.charCodeAt(i + 1)) &&
      (!i || !isWord(code[i - 1]) && !')]}?'.includes(code[i - 1]))

    if (wordEnd || isNumber || isWord(curr)) {
      const start = i++
      if (wordEnd) i = wordEnd
      else while (i < code.length && isWord(code[i])) i++
      if (isDigit && code[i] === '.' && isDigitCode(code.charCodeAt(i + 1))) {
        i++
        while (i < code.length && isWord(code[i])) i++
      }
      const value = code.slice(start, i)
      const normalized = normalize(value)
      const type = typeKeywords.has(normalized)
        ? T_CLASS
        : keywords.has(normalized)
          ? T_KEYWORD
          : lastSignificant === '.' || options?.keys && isKey(code, i, options.keys, true)
            ? T_PROPERTY
            : (isNumber || value === 'null' || isUpperStart(value))
              ? T_CLASS
              : T_IDENTIFIER
      append(type, value)
      continue
    }

    if (signs.has(curr)) {
      // A run of dots (`..`, `...`) is one operator, so only a single `.` starts a property.
      const start = i++
      if (curr === '.') while (code[i] === '.') i++
      append(T_SIGN, code.slice(start, i))
      // A dot before a space, or alone at the end of a line as in `git add .`, accesses no property.
      if (curr === '.' && (isInlineSpace(code, i) || !((code[start - 1] || '') + code[i]).trim())) lastSignificant = ''
      continue
    }

    symbol.lastIndex = i
    const [value] = symbol.exec(code) || [curr]
    append(T_STRING, value)
    i += value.length
  }

  return tokens
}

/** @param {string} code @param {ParseOptions | undefined} options */
function parse(code, options) {
  const parsed = assemble(code, tokenize(code, options))
  if (options?.annotateLine) {
    for (const line of parsed.lines) options.annotateLine(line)
  }
  return parsed
}

export { generate, parse, render, SugarHigh, tokenize }

/**
 * @typedef {Object} ParseOptions
 * @property {Set<string>} [keywords]
 * @property {Set<string>} [typeKeywords]
 * @property {(curr: string, next: string, index: number, code: string) => number | boolean} [onCommentStart] 0 = none; 1 = line comment; 2 = block comment.
 * @property {(prev: string, curr: string, index: number, code: string, start: number) => number | boolean} [onCommentEnd] The same numbers, for the comment that ends at `curr`.
 * @property {(curr: string, index: number, code: string) => number | null | undefined} [onLiteral]
 * @property {':' | '='} [keys] Separator after a key; the word or quoted string before it is a property.
 * @property {boolean} [caseInsensitive]
 * @property {RegExp} [word] Sticky (`y`) pattern for words the default lexer would split, such as CSS `font-size` or Rust `'a`.
 * @property {(code: string, options: ParseOptions) => Array<[number, string]>} [tokenize]
 * @property {(line: AnnotateLine) => void} [annotateLine]
 */

/**
 * @typedef {Object} DisplayOptions
 * @property {Partial<Record<TokenType, string>>} [cx]
 * @property {(token: MarkToken) => void} [mark]
 * @property {(line: MarkLine) => void} [markLine]
 */

/**
 * @typedef {'identifier' | 'keyword' | 'string' | 'class' | 'property' | 'entity' | 'jsxliterals' | 'sign' | 'comment' | 'break' | 'space'} TokenType
 * @typedef {{
 *   type: TokenType
 *   value: string
 *   className: string
 *   style: Record<string, string | number>
 *   properties: Record<string, string | number | boolean>
 * }} MarkToken
 * @typedef {{ type: TokenType, value: string }} ParsedToken
 * @typedef {{
 *   index: number
 *   value: string
 *   tokens: ParsedToken[]
 *   annotations: string[]
 * }} ParsedLine
 * @typedef {ParsedLine} AnnotateLine
 * @typedef {ParsedLine & {
 *   className: string
 *   style: Record<string, string | number>
 *   properties: Record<string, string | number | boolean>
 * }} MarkLine
 * @typedef {{ value: string, lines: ParsedLine[] }} ParsedCode
 */
