// @ts-check
import { onCommentEnd, onCommentStart } from '../presets/hash-comment-base.js'

export const keywords = new Set([
  'after', 'alias', 'and', 'case', 'catch', 'cond', 'def', 'defdelegate', 'defexception',
  'defguard', 'defguardp', 'defimpl', 'defmacro', 'defmacrop', 'defmodule', 'defoverridable',
  'defp', 'defprotocol', 'defstruct', 'do', 'else', 'end', 'false', 'fn', 'for', 'if', 'import',
  'in', 'nil', 'not', 'or', 'quote', 'raise', 'receive', 'require', 'rescue', 'reraise', 'throw',
  'true', 'try', 'unless', 'unquote', 'use', 'when', 'with',
])

// Keyword lists and maps: `[name: "x"]`, `%{ok: true}`.
export const keys = ':'

// Function names may end in `?` or `!`, such as `empty?` and `fetch!`.
export const word = /[A-Za-z_]\w*[?!](?!=)/y

const sigil = /~[A-Za-z]+("""|'''|[/|"'([{<])/y
const atom = /:(?:[A-Za-z_]\w*[?!]?|"(?:\\.|[^"\\])*")/y
/** @type {Record<string, string>} */
const pairs = { '(': ')', '[': ']', '{': '}', '<': '>' }

/** @param {string} code @param {number} i @param {string} close */
function closeAt(code, i, close) {
  for (; i < code.length; i++) {
    if (code[i] === '\\') i++
    else if (code.startsWith(close, i)) return i + close.length
  }
  return code.length
}

/**
 * Heredocs, sigils, atoms, and character literals such as `?"` are single literals.
 * @param {string} curr @param {number} index @param {string} code
 */
export function onLiteral(curr, index, code) {
  if (curr === '"' || curr === "'") {
    const fence = curr.repeat(3)
    return code.startsWith(fence, index) ? closeAt(code, index + 3, fence) - index : 0
  }
  if (/\w/.test(code[index - 1] || '')) return 0
  if (curr === '~') {
    sigil.lastIndex = index
    const open = sigil.exec(code)?.[1]
    if (!open) return 0
    let end = closeAt(code, sigil.lastIndex, open.length > 1 ? open : pairs[open] || open)
    while (/[A-Za-z]/.test(code[end] || '')) end++
    return end - index
  }
  if (curr === ':' && code[index - 1] !== ':') {
    atom.lastIndex = index
    return atom.test(code) ? atom.lastIndex - index : 0
  }
  const next = code[index + 1]
  if (curr === '?' && next && !/\s/.test(next)) return next === '\\' ? 3 : 2
  return 0
}

export { onCommentEnd, onCommentStart }
