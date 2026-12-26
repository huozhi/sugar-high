// @ts-check

// The terminal's own palette, so code follows the user's color scheme.
const defaults = {
  keyword: 35,
  string: 32,
  class: 33,
  property: 36,
  entity: 34,
  comment: 90,
}

/**
 * Source may hold escape sequences that clear the screen or retitle the window. Show them instead.
 * @param {string} value
 */
const visible = (value) => value.replace(/[\0-\x08\x0a-\x1f\x7f-\x9f]/g, (char) => {
  const code = char.charCodeAt(0)
  return code < 32 ? String.fromCharCode(0x2400 + code) : code === 127 ? '\u2421' : '\ufffd'
})

/**
 * Color parsed code for a terminal. Every line resets its own color.
 * @param {import('./core.js').ParsedCode} parsed
 * @param {import('./ansi.js').AnsiOptions} [options]
 */
export function ansi(parsed, options) {
  /** @type {Record<string, string | number | undefined>} */
  const colors = { ...defaults, ...options?.colors }
  return parsed.lines.map(({ tokens }) => {
    let line = ''
    /** @type {string | number} */
    let current = ''
    for (const { type, value } of tokens) {
      const color = colors[type] || ''
      if (value && type !== 'space' && color !== current) {
        line += `\x1b[${color || 39}m`
        current = color
      }
      line += visible(value)
    }
    return current ? line + '\x1b[39m' : line
  }).join('\n')
}
