// @ts-check
import { T_IDENTIFIER, T_SIGN } from '../shared.js'
import { onCommentEnd, onCommentStart } from '../presets/plain-base.js'

export const keywords = new Set([])

// A backtick fence cannot have another backtick in its info string.
const blockStart = /^((?: {0,3}>[ \t]?)* {0,3})(`{3,}(?=[^`]*$)|~{3,})?/

/** @param {string} container @param {Array<[number, number]>} [ranges] */
function scanQuotes(container, ranges) {
  let quoteDepth = 0
  for (let i = 0; i < container.length; i++) {
    if (container[i] !== '>') continue
    ranges?.push([i, i + 1])
    quoteDepth++
  }
  return quoteDepth
}

/** @param {string} code */
export const tokenize = (code) => {
  /** @type {Array<[number, string]>} */
  const tokens = []
  let fence = ''
  let fenceDepth = 0

  /** @param {number} type @param {string} value */
  const append = (type, value) => {
    if (!value) return
    const previous = tokens[tokens.length - 1]
    if (previous?.[0] === type) previous[1] += value
    else tokens.push([type, value])
  }

  for (const part of code.match(/[^\n]*(?:\n|$)/g) || []) {
    if (!part) continue
    const newline = part.match(/\r?\n$/)?.[0] || ''
    const line = part.slice(0, part.length - newline.length)
    /** @type {Array<[number, number]>} */
    const ranges = []
    const [, container, fenceMarker] = line.match(blockStart) || []
    const quoteDepth = scanQuotes(container, !fence || fenceDepth ? ranges : undefined)
    const start = container.length

    // Leaving the enclosing quote ends the fence before this line is processed.
    if (quoteDepth < fenceDepth) fence = ''
    if (fence) {
      // A quoted example cannot close its surrounding fence.
      if (
        quoteDepth === fenceDepth &&
        fenceMarker?.[0] === fence[0] &&
        fenceMarker.length >= fence.length &&
        /^\s*$/.test(line.slice(start + fenceMarker.length))
      ) {
        ranges.push([start, start + fenceMarker.length])
        fence = ''
      }
    } else if (fenceMarker) {
      ranges.push([start, start + fenceMarker.length])
      fence = fenceMarker
      fenceDepth = quoteDepth
    } else {
      const prefix = line.slice(start).match(
        /^(#{1,6}(?=\s)|(?:[-+*]|\d+[.)])(?=\s)|(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$)/,
      )?.[1]
      if (prefix) ranges.push([start, start + prefix.length])

      for (const match of line.matchAll(/(`+)(.*?)\1|(\*{1,3}|_{1,3}|~{2})(?=\S)(.*?\S)\3/g)) {
        const marker = match[1] || match[3]
        if (
          line[match.index - 1] === '\\' ||
          (marker[0] === '_' && /\w/.test(line[match.index - 1] || ''))
        ) continue
        ranges.push(
          [match.index, match.index + marker.length],
          [match.index + match[0].length - marker.length, match.index + match[0].length],
        )
      }
    }

    let offset = 0
    for (const [rangeStart, rangeEnd] of ranges.sort((a, b) => a[0] - b[0])) {
      if (rangeStart < offset) continue
      append(T_IDENTIFIER, line.slice(offset, rangeStart))
      append(T_SIGN, line.slice(rangeStart, rangeEnd))
      offset = rangeEnd
    }
    append(T_IDENTIFIER, part.slice(offset))
  }

  return tokens
}

/** @param {import('../core.js').AnnotateLine} line @param {{ fenceDepth?: number }} [state] */
export const annotateLine = (line, state = {}) => {
  if (state.fenceDepth === 0 && !line.tokens.some(token => token.type === 'sign')) return

  const [, container, marker] = line.value.match(blockStart) || []
  const quoteDepth = scanQuotes(container)
  if (state.fenceDepth && quoteDepth < state.fenceDepth) state.fenceDepth = undefined
  // Only real delimiters are signs, sometimes joined to a preceding quote prefix.
  if (marker && line.tokens.some(token => token.type === 'sign' && token.value.endsWith(marker))) {
    state.fenceDepth = state.fenceDepth === undefined ? quoteDepth : undefined
  } else if (state.fenceDepth !== undefined) return

  let annotation = ''
  if (/^#{1,6}\s/.test(line.value)) annotation = 'markdown-heading'
  else if (/^\s*>/.test(line.value)) annotation = 'markdown-quote'
  else if (/^\s*(?:[-*+] |\d+[.)] )/.test(line.value)) annotation = 'markdown-list'
  else if (marker?.[0] === '`') annotation = 'markdown-fence'
  if (annotation) line.annotations.push(annotation)
}

export { onCommentEnd, onCommentStart }
