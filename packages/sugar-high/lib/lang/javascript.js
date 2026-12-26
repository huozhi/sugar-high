// @ts-check
import { tokenize as tokenizeJavaScript } from '../presets/javascript-runtime.js'

/**
 * Fast, heuristic TS detection. It intentionally prefers speed over full parsing.
 * @param {string} code
 * @returns {boolean}
 */
function isLikelyTypeScript(code) {
  let tsScore = 0

  // TS-only declarations and operators.
  if (/\binterface\s+[A-Za-z_$][\w$]*/.test(code)) tsScore += 2
  if (/\btype\s+[A-Za-z_$][\w$]*\s*=/.test(code)) tsScore += 2
  if (/\benum\s+[A-Za-z_$][\w$]*/.test(code)) tsScore += 2
  if (/\b(?:implements|readonly|declare|namespace|satisfies|infer|keyof|asserts)\b/.test(code)) tsScore += 2

  // Common TS annotations/signatures.
  if (/:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?(?=\s*[,)=;{])/m.test(code)) tsScore += 1
  if (/\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*:\s*/.test(code)) tsScore += 1
  if (/\)\s*:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?\s*(?:=>|\{)/.test(code)) tsScore += 1

  return tsScore >= 2
}

// JavaScript includes JSX and preserves the lightweight TypeScript heuristic used by the default
// highlighter. Use the TypeScript preset to force TS/TSX behavior for ambiguous snippets.
export const tokenize = (code, options) => tokenizeJavaScript(code, options, isLikelyTypeScript)
