// @ts-check
import * as css from './css.js'
import { tokenize as tokenizeJavaScript } from './javascript.js'

const cssOptions = {
  keywords: css.keywords,
  word: css.word,
  onCommentStart: css.onCommentStart,
  onCommentEnd: css.onCommentEnd,
  onLiteral: css.onLiteral,
}

const htmlOptions = {
  keywords: new Set(),
  jsx: true,
  regex: false,
  templateStrings: false,
  onCommentStart: (_currentChar, _nextChar, index, code) => code.startsWith('<!--', index) ? 2 : 0,
  onCommentEnd: (_prevChar, _currChar, index, code) => code.slice(index - 2, index + 1) === '-->' ? 2 : 0,
}

const tokenizeHtml = (code) => tokenizeJavaScript(code, htmlOptions)

// Vue allows self-closing blocks such as `<script src="./app.ts" />`, which have no body.
const embeddedOpeningTag = /^<\s*(script|style)\b(?![^]*\/>$)/i
// The final `>` may not have arrived yet while code is streaming.
const embeddedClosingTag = (tag) => new RegExp(`</\\s*${tag}\\s*(?:>|$)`, 'ig')

/** Find the end of a markup tag without treating `>` inside quotes as its end. */
function findTagEnd(code, start) {
  let quote = ''
  for (let index = start; index < code.length; index++) {
    const character = code[index]
    if (quote) {
      if (character === quote) quote = ''
    } else if (character === '"' || character === "'") {
      quote = character
    } else if (character === '>') {
      return index + 1
    }
  }
  return -1
}

/**
 * Find real script/style blocks while ignoring comments and quoted attributes.
 * As in HTML, a block without a closing tag runs to the end of the code.
 */
function findEmbeddedBlocks(code) {
  const blocks = []
  let index = 0
  while (index < code.length) {
    if (code.startsWith('<!--', index)) {
      const commentEnd = code.indexOf('-->', index + 4)
      index = commentEnd === -1 ? code.length : commentEnd + 3
      continue
    }
    if (code[index] !== '<') {
      index++
      continue
    }

    const openEnd = findTagEnd(code, index)
    if (openEnd === -1) break
    const opening = code.slice(index, openEnd)
    const match = opening.match(embeddedOpeningTag)
    if (!match) {
      index = openEnd
      continue
    }

    const tag = match[1].toLowerCase()
    const closing = embeddedClosingTag(tag)
    closing.lastIndex = openEnd
    const closeMatch = closing.exec(code)
    const end = closeMatch ? closing.lastIndex : code.length
    blocks.push({ start: index, openEnd, closeStart: closeMatch ? closeMatch.index : end, end, tag })
    index = end
  }
  return blocks
}

/**
 * Tokenize HTML-like files while delegating script and style bodies to their
 * existing language presets. Framework-specific template syntax remains HTML-like.
 * @param {string} code
 * @returns {Array<[number, string]>}
 */
export function tokenizeEmbeddedHtml(code) {
  const blocks = findEmbeddedBlocks(code)
  if (!blocks.length) return tokenizeHtml(code)

  /** @type {Array<[number, string]>} */
  const tokens = []
  /** @param {Array<[number, string]>} part */
  const append = (part) => {
    for (let index = 0; index < part.length; index++) tokens.push(part[index])
  }
  let cursor = 0

  for (const block of blocks) {
    const { start, openEnd, closeStart, end, tag } = block

    append(tokenizeHtml(code.slice(cursor, start)))
    append(tokenizeHtml(code.slice(start, openEnd)))
    append(tag === 'style'
      ? css.tokenize(code.slice(openEnd, closeStart), cssOptions)
      : tokenizeJavaScript(code.slice(openEnd, closeStart), { jsx: false }))
    append(tokenizeHtml(code.slice(closeStart, end)))
    cursor = end
  }

  append(tokenizeHtml(code.slice(cursor)))
  return tokens
}
