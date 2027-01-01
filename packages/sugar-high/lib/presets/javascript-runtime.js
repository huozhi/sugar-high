// @ts-check

import {
  T_BREAK, T_CLASS as T_CLS_NUMBER, T_COMMENT, T_ENTITY, T_IDENTIFIER,
  T_JSX_LITERALS, T_KEYWORD, T_PROPERTY, T_SIGN, T_SPACE, T_STRING,
} from '../shared.js'
import { onCommentEnd as isCommentEnd_Js } from './clike-base.js'

/** @param {string} words */
const wordSet = (words) => new Set(words.split(' '))

const JsWords = 'for do while if else return function var let const true false undefined this new delete typeof in instanceof void break continue switch case default throw try catch finally debugger with yield async await class extends super import export from static'
const Keywords_Js = /* @__PURE__ */ wordSet(JsWords)
const Keywords_Ts = /* @__PURE__ */ wordSet(JsWords + ' type interface enum implements readonly abstract declare namespace module private protected public override keyof infer is asserts satisfies as unknown never any number string boolean bigint symbol object')
const FieldModifiers = /* @__PURE__ */ wordSet('readonly static public private protected declare override abstract')

const JSXBrackets = '<>{}[]'
// Holds `</` and `/>` too, so it matches every sign token.
const Signs = `+-*%=!&|^~?:.,;'"()#@\\</>{}[]`

// Text whose characters change no state, matched at the cursor.
const AttributeName = /[$\w-]*/y
const QuotedText = /[^"'\\]*/y
const TemplateText = /[^`$\\]*/y
const JsxText = /[^ \n\r<>{}[\]]*/y
// `/` is literal inside character classes, e.g. `[/]`.
const RegexText = /(?!\*)(?:\\.|\[(?:\\.|[^\\\]\r\n\u2028\u2029])*\]|[^\\/[\r\n\u2028\u2029])+\/[a-z]*/y
const LineTerminator = /[\r\n\u2028\u2029]/

/** Find the end of a balanced type argument list, including quoted literal types. */
function typeArgumentEnd(code, startIndex, unmatched) {
  if (unmatched.has(startIndex)) return -1
  const openings = []
  let braces = 0
  for (let i = startIndex; i < code.length; i++) {
    const ch = code[i]
    if (ch === '"' || ch === "'") {
      const quote = ch
      while (++i < code.length && code[i] !== quote) {
        if (code[i] === '\\') i++
      }
    } else if (ch === '{' || ch === '(') {
      braces++
    } else if (ch === '}' || ch === ')') {
      // An unopened `)` or `}` ends the expression, as in `if (a < b) f(`>`)`.
      if (!braces) break
      braces--
    } else if (ch === ';' && !braces) {
      break
    } else if (ch === '<') {
      openings.push(i)
    } else if (ch === '>' && code[i - 1] !== '=') {
      openings.pop()
      if (openings.length === 0) return i + 1
    }
  }
  // Each still-open `<` would hit the same boundary or an earlier one.
  for (const index of openings) unmatched.add(index)
  return -1
}

// Distinguish <T>value; from JSX text using the same bounded lookahead as generic arrows.
function isTypeAssertion(code, start, end) {
  const tail = code.slice(end, end + 320)
  return /^<[\w$]+[<>]/.test(code.slice(start, end)) &&
    /^\s*[\w$(][\w$.()[\]]*\s*(?:;|\/[/*])/.test(tail) &&
    // Prefer JSX when a closing tag appears before a quoted string.
    !/^[^'"`]*<\//.test(tail)
}

/** Detect `<T extends U>`, `<T, U>`, and `<T>(...) => ...` without entering JSX mode. */
function isTypeParameterListStart(code, start, end) {
  // TypeScript also reads these as type parameters in TSX, unlike `<T extends />` and `<T extends={x}>`.
  if (/^<(?:const\s+)?[\w$]+\s*(?:,|\sextends\s+[^\s=/>])/.test(code.slice(start, end))) return true
  let i = end
  while (/\s/.test(code[i])) i++
  if (code[i] !== '(') return false
  // The arrow must follow the parameters' own `)`, not one later in the code.
  for (let depth = 0, limit = Math.min(code.length, end + 320); i < limit; i++) {
    if (code[i] === '(') depth++
    else if (code[i] === ')' && !--depth) {
      return /^\s*(?::[\s\S]{0,120}?)?=>/.test(code.slice(i + 1, i + 200))
    }
  }
  return false
}

/** @param {string | undefined} str Whether it starts with a word character. */
const isWord = (str) => {
  const c = str ? str.charCodeAt(0) : 0
  return c > 96 && c < 123 || c > 64 && c < 91 || c > 47 && c < 58 || c === 95 || c === 36 || c > 127
}
/** @param {string} str */
const isIdentifier = (str) => /^(?!\d)[\w$\x80-\uffff]+$/.test(str)
/** @param {string} str Whether a word starts like a class or number. */
const isCls = (str) => str === 'null' || /^[\dA-Z\p{Lu}]/u.test(str)
/** @param {string} str Whether a string is all whitespace. */
const isBlank = (str) => str && !str.trim()
/** @param {string} str Whether pending text is all spaces. A lone carriage return is not one. */
const isSpaces = (str) => isBlank(str) && !str.includes('\r')
const isQuote = (chr) => chr === '"' || chr === "'"

/** @returns {number} 0 = none; 1 = line comment; 2 = block comment */
const isCommentStart_Js = (curr, next) => curr === '/' ? '/*'.indexOf(next) + 1 : 0

/**
 * @param {string} code
 * @param {HighlightOptions | undefined} options
 * @param {(code: string) => boolean} [detectTypeScript] Decides when `options.typescript` is unset.
 * @return {Array<[number, string]>}
 */
function tokenize(code, options, detectTypeScript) {
  const {
    keywords, typeKeywords, keys, caseInsensitive,
    onCommentStart = isCommentStart_Js,
    onCommentEnd = isCommentEnd_Js,
    jsx = true,
    regex = true,
    templateStrings = true,
  } = options || {}
  let isTs = options?.typescript
  // The TypeScript heuristic scans the whole input, so run it only once a TS-only keyword appears.
  const isTypeScript = () => isTs ??= detectTypeScript?.(code)
  /** @param {string} word */
  const hasKeyword = (word) => keywords ? keywords.has(word)
    : Keywords_Ts.has(word) && (Keywords_Js.has(word) || isTypeScript())
  const defaultComments = onCommentStart === isCommentStart_Js

  let i = 0
  let current = ''
  /** @type {[number, string]} */
  let last = [-1, '']
  /** @type {[number, string]} */
  let beforeLast = [-2, '']
  /** @type {Array<[number, string]>} */
  const tokens = []

  /**
   * TS generics (`Map<string>`) and JSX (`<div>`) share the same `<Name …>` lexical shape.
   * Recognized type argument lists are consumed in JavaScript mode before the JSX tag lexer.
   * Each nested element or fragment saves its parent's tag and expression state here.
   * @type {Array<[0 | 1 | 2, number, number]>}
   */
  const jsxContexts = []
  /** @type {0 | 1 | 2} 0 = none; 1 = inside `<open`; 2 = inside `</close` */
  let jsxTag = 0
  let jsxExprDepth = 0
  let jsxTagExpr = 0
  const unmatchedTypeArguments = new Set()

  /** @param {0 | 1} tag */
  const openJsx = (tag) => {
    jsxContexts.push([jsxTag, jsxExprDepth, jsxTagExpr])
    jsxTag = tag
    jsxExprDepth = jsxTagExpr = 0
  }
  const closeJsx = () => {
    [jsxTag, jsxExprDepth, jsxTagExpr] = jsxContexts.pop() || [0, 0, 0]
  }
  /** Whether the cursor is in text between tags. */
  const inJsxText = () => jsxContexts.length && !jsxExprDepth && !jsxTag

  /** The open quote, if any. */
  let quote = ''
  let quoteToken = 0
  // One entry per open template after the outermost code: -1 means literal text;
  // otherwise it counts unmatched `{` inside `${...}`, excluding its opening brace.
  const templateStack = [0]
  const inTemplate = () => templateStack[templateStack.length - 1] === -1

  /**
   * @param {string} token
   * @returns {number}
   */
  const classify = (token) => {
    // First checking if they're attributes values
    if (jsxTag) {
      if (quote) return T_STRING
      if (isIdentifier(token)) {
        if (last[1] === '<' || last[1] === '</') return T_ENTITY
        if (!jsxTagExpr && isBlank(tokens[tokens.length - 1]?.[1])) return T_PROPERTY
      }
    }
    if (inJsxText()) return T_JSX_LITERALS
    if (quote || inTemplate()) return T_STRING

    const word = caseInsensitive ? token.toLowerCase() : token
    const afterDot = last[1] === '.'
    if (typeKeywords?.has(word)) return afterDot ? T_IDENTIFIER : T_CLS_NUMBER
    // Only custom keywords can hold punctuation.
    if ((keywords || isWord(word)) && hasKeyword(word)) return afterDot ? T_IDENTIFIER : T_KEYWORD
    // Past ASCII, a pending word may hold spaces, such as a no-break space.
    if (token < '\x80' ? !isWord(token) : isSpaces(token) || !isIdentifier(token)) {
      return Signs.includes(token) ? T_SIGN : isSpaces(token) ? T_SPACE : T_STRING
    }
    return isCls(token) ? jsxTag && !jsxTagExpr ? T_IDENTIFIER : T_CLS_NUMBER
      : afterDot && isIdentifier(beforeLast[1]) ? T_PROPERTY : T_IDENTIFIER
  }

  /**
   * Finish a token, by default the pending one.
   * @param {number} [type]
   * @param {string} [token]
   */
  const append = (type, token = current) => {
    current = ''
    if (!token) return
    /** @type {[number, string]} */
    const pair = [type ?? classify(token), token]
    if (pair[0] !== T_SPACE && pair[0] !== T_BREAK) {
      // Look through comments before keywords, but keep the immediate context for signs like `.`.
      if (last[0] !== T_COMMENT || pair[0] === T_SIGN) beforeLast = last
      last = pair
    }
    if (jsxTag && pair[0] === T_SIGN) {
      if (token === '{' || token === '${') jsxTagExpr++
      if (token === '}') jsxTagExpr--
    }
    tokens.push(pair)
  }

  /** Consume the text after the cursor that matches a sticky pattern. @param {RegExp} pattern */
  const take = (pattern) => {
    const start = pattern.lastIndex = i + 1
    if (pattern.test(code)) i = pattern.lastIndex - 1
    return code.slice(start, i + 1)
  }

  /** @param {[number, string]} token */
  const isValue = ([kind, value]) => kind === T_SIGN
    ? value === ')' || value === ']'
    : kind < T_SIGN && kind !== T_KEYWORD

  /** Whether `<` follows a value or type name, so it compares or opens type arguments. */
  const isAfterName = () => {
    const word = current.trim()
    // After a dot, a keyword such as `infer` in `z.infer<T>` is only a name.
    return word
      ? isWord(word) && (isCls(word) || last[1] === '.' || !hasKeyword(word))
      : last[1] && last[0] !== T_STRING && isValue(last)
  }

  /** Whether a value ends earlier on this line, so `/` divides it. Comments may come between. */
  const followsValue = () => {
    let i = tokens.length
    while (i--) {
      const [kind, value] = tokens[i]
      if (kind !== T_SPACE && kind !== T_COMMENT) {
        // Postfix `x++`, `x--` and the TypeScript non-null `x!` directly follow another token.
        const before = tokens[i - 1] || last
        const pair = before[1] + value
        return isValue(tokens[i]) || pair === '++' || pair === '--' ||
          isTs && value === '!' && isValue(before)
      }
      if (LineTerminator.test(value)) return false
    }
  }

  /** Whether the pending keyword before a `:` names a key, field, or parameter. */
  const isKeywordName = () => {
    // `this: T` types the receiver of a function.
    if (!hasKeyword(current) || current === 'this' && last[1] === '(') return false
    const [kind, value] = last[0] === T_COMMENT ? beforeLast : last
    // `default:` also belongs to a switch.
    if (current === 'default' && value !== ',' && (value !== '{' || beforeLast[1] === ')')) return false
    if (kind === T_SIGN && '{(,;'.includes(value) || FieldModifiers.has(value)) return true
    // Without separators, a member starts a line after a complete one.
    if (kind === T_SIGN && !'})]>'.includes(value) || value === 'case') return false
    let i = tokens.length
    while (i-- && tokens[i][0] === T_SPACE);
    return tokens[i]?.[0] === T_BREAK
  }

  for (; i < code.length; i++) {
    const curr = code[i]
    const next = code[i + 1]
    const inTemplateText = inTemplate()
    const inText = inJsxText()

    // Quotes are plain text inside JSX text and template literals.
    if (!inText && !inTemplateText && isQuote(curr)) {
      append()
      const closes = quote === curr
      if (!quote) quoteToken = tokens.length
      quote = closes ? '' : quote || curr
      append(T_STRING, curr)
      if (keys && closes) {
        let end = i + 1
        while (/\s/.test(code[end])) end++
        if (code[end] === keys) while (quoteToken < tokens.length) tokens[quoteToken++][0] = T_PROPERTY
      }
      continue
    }

    if (!inText && !quote) {
      const depth = templateStack.length - 1
      if (templateStrings && curr === '`') {
        append()
        if (inTemplateText) templateStack.pop()
        else templateStack.push(-1)
        append(T_STRING, curr)
        continue
      }
      if (inTemplateText) {
        if (curr === '$' && next === '{') {
          append()
          templateStack[depth] = 0
          append(T_SIGN, '${')
          i++
          continue
        }
      } else if (depth) {
        if (curr === '{') templateStack[depth]++
        if (curr === '}') {
          append()
          if (!templateStack[depth]--) {
            append(T_SIGN, curr)
            continue
          }
        }
      }
    }

    // Inside string content only quotes, escapes and template delimiters change state.
    if (quote || inTemplateText) {
      current += curr
      // Consume the escaped character before the next delimiter check.
      if (curr === '\\') current += code[++i] || ''
      current += take(quote ? QuotedText : TemplateText)
      continue
    }

    if (jsx && curr === '<') {
      // Parse type arguments in JavaScript mode even when surrounded by JSX.
      const end = inText ? -1 : typeArgumentEnd(code, i, unmatchedTypeArguments)
      if (end > i && (isAfterName() || (current.trim() || last[1]) === 'function' ||
        isTypeParameterListStart(code, i, end) ||
        isTs && isTypeAssertion(code, i, end))) {
        append()
        for (const [kind, value] of tokenize(code.slice(i, end), {
          ...options, jsx: false, typescript: !!isTypeScript(),
        })) append(kind, value)
        i = end - 1
        continue
      }

      if (next === '>' || code.startsWith('</>', i)) {
        append()
        if (next === '>') openJsx(0)
        else closeJsx()
        const sign = next === '>' ? '<>' : '</>'
        append(T_SIGN, sign)
        i += sign.length - 1
        continue
      }

      let isTag
      let opens = next && next !== '/'
      if (jsxContexts.length) {
        // `prop=<Element />` opens a nested element as an unbraced attribute value.
        const inTag = jsxTag && !jsxTagExpr
        opens &&= isIdentifier(next) && (!inTag || (current.trim() || last[1]) === '=')
        isTag = inTag || opens || next === '/'
      } else if (!jsxTag && /^[a-z/]$/i.test(next)) {
        // A pending word before `<` takes precedence over the last flushed token.
        let before = i
        while (/\s/.test(code[--before]));
        isTag = !(isAfterName() || current === 'true' || current === 'false') ||
          before < 0 || !/[$\w\])]/.test(code[before])
      }
      if (isTag) {
        append()
        if (opens) openJsx(1)
        // `</` before the tag's `>` starts a closing tag, whose `>` then ends the element.
        else if (next === '/') {
          jsxTag = 2
          i++
        }
        append(T_SIGN, next === '/' ? '</' : curr)
        continue
      }
    }

    if (inText && curr === '{') {
      append()
      append(T_SIGN, curr)
      jsxExprDepth = 1
      continue
    }

    if (jsxTag && jsxContexts.length) {
      if (!jsxTagExpr) {
        // Not `=>` or `/>`.
        if (curr === '>' && !'/='.includes(code[i - 1])) {
          append()
          if (jsxTag > 1) closeJsx()
          else jsxTag = 0
          append(T_SIGN, curr)
          continue
        }
        // Self-closing tag: restore the containing element or expression.
        if (curr === '/' && next === '>') {
          append()
          closeJsx()
          append(T_SIGN, '/>')
          i++
          continue
        }
      }
      // `-` in data-prop / aria-label. Consume the complete attribute as one property.
      if (curr === '-' && current) {
        append(T_PROPERTY, current + curr + take(AttributeName))
        continue
      }
      // `=` in property=<value>
      if (next === '=' && !isSpaces(curr)) {
        if (isSpaces(current)) append()
        if (isIdentifier(current + curr)) {
          append(T_PROPERTY, current + curr)
          continue
        }
      }
    }

    const commentType = (!inText || !defaultComments) && onCommentStart(curr, next, i, code)
    if (commentType) {
      append()
      const start = i
      // The two characters that open a block comment do not close it, as in `/*/`.
      i += commentType === 2 ? 3 : 1
      while (i < code.length && onCommentEnd(code[i - 1], code[i], i, code, start) != commentType) i++
      append(T_COMMENT, code.slice(start, i + 1))
    } else if (curr === '/' && regex && (!jsxContexts.length || jsxExprDepth || jsxTagExpr > 0)) {
      append()
      const [kind, value] = last
      const canStartRegex = kind < 0 || kind === T_COMMENT || kind === T_SIGN && value !== ')' ||
        kind === T_KEYWORD && (
          value === 'return' && beforeLast[1] !== '.' && beforeLast[1] !== '#' ||
          value === 'default' && beforeLast[1] === 'export'
        )
      const rest = canStartRegex && !followsValue() && take(RegexText)
      append(rest ? T_STRING : undefined, curr + (rest || ''))
    } else if (curr === ' ' || curr === '\n' || curr === '\r' && next === '\n') {
      if (curr === ' ' && (!current || inText || isSpaces(current))) {
        const start = i
        while (code[i + 1] === ' ') i++
        current += code.slice(start, i + 1)
        if (code[i + 1] === '<') append()
      } else {
        append()
        if (curr === '\r') i++
        append(inText ? T_JSX_LITERALS : curr === ' ' ? T_SPACE : T_BREAK, curr === '\r' ? '\r\n' : curr)
      }
    } else if (inText) {
      if (JSXBrackets.includes(curr)) {
        append()
        append(T_JSX_LITERALS, curr)
      } else {
        // JSX text only changes state at brackets, spaces and line breaks.
        current += curr
        if (defaultComments) current += take(JsxText)
      }
    } else {
      if ((curr === ':' || (curr === '?' || curr === '!') && next === ':') && isKeywordName()) append(T_IDENTIFIER)
      if (Signs.includes(curr)) {
        append()
        current = curr
        if (curr === '<' && next === '/' || curr === '/' && next === '>') {
          i++
          append(T_SIGN, curr + next)
        } else if (JSXBrackets.includes(curr)) append()
        if (jsxExprDepth) {
          if (curr === '{') jsxExprDepth++
          if (curr === '}') jsxExprDepth--
        }
      } else {
        const word = isWord(curr)
        if (current && word !== isWord(current[current.length - 1])) append()
        // Word characters cannot change JavaScript syntax state. Consume the rest
        // together; custom comment hooks and JSX attributes still inspect each character.
        const start = i
        if (word && !jsxTag && defaultComments) while (isWord(code[i + 1])) i++
        current += code.slice(start, i + 1)
      }
    }
  }

  append()

  return tokens
}

export { tokenize }

/**
 * @typedef {Object} HighlightOptions
 * @property {Set<string>} [keywords]
 * @property {Set<string>} [typeKeywords]
 * @property {(curr: string, next: string, index: number, code: string) => number | boolean} [onCommentStart]
 * @property {import('../core.js').ParseOptions['onCommentEnd']} [onCommentEnd]
 * @property {':' | '='} [keys] Separator after a quoted key.
 * @property {boolean} [jsx] Whether JSX tag parsing is enabled.
 * @property {boolean} [regex] Whether JavaScript-style regular expressions are enabled.
 * @property {boolean} [templateStrings] Whether JavaScript template strings are enabled.
 * @property {boolean} [caseInsensitive] Whether keyword matching ignores case.
 * @property {boolean} [typescript] Override heuristic TypeScript detection.
 * @property {(line: import('../core.js').AnnotateLine) => void} [annotateLine]
 */
