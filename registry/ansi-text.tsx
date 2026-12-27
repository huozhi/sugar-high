import type { CSSProperties } from 'react'

// The colors `ansi()` uses in a terminal, back in the theme of the page.
const palette = [
  undefined, // black
  'var(--destructive)',
  'var(--sh-string)',
  'var(--sh-class)',
  'var(--sh-entity)',
  'var(--sh-keyword)',
  'var(--sh-property)',
  undefined, // white
]

function paletteColor(n: number) {
  if (n === 8) return 'var(--sh-comment)'
  if (n < 16) return palette[n % 8]
  if (n > 231) return `rgb(${Array(3).fill((n - 232) * 10 + 8)})`
  return `rgb(${[36, 6, 1].map((size) => Math.floor((n - 16) / size) % 6).map((level) => level && level * 40 + 55)})`
}

/** Apply the next style code. Longer codes, such as `38;5;12`, take their own values from the list. */
function applyCode(style: CSSProperties, codes: number[]): CSSProperties {
  const code = codes.shift() ?? 0
  if (code === 0) return {}
  if (code === 1) return { ...style, fontWeight: 600 }
  if (code === 2) return { ...style, opacity: 0.6 }
  if (code === 3) return { ...style, fontStyle: 'italic' }
  if (code === 4) return { ...style, textDecoration: 'underline' }
  if (code === 22) return { ...style, fontWeight: undefined, opacity: undefined }
  if (code === 23) return { ...style, fontStyle: undefined }
  if (code === 24) return { ...style, textDecoration: undefined }
  if (code === 38 || code === 48) {
    const color = codes.shift() === 5 ? paletteColor(codes.shift() ?? 0) : `rgb(${codes.splice(0, 3)})`
    return code === 38 ? { ...style, color } : { ...style, backgroundColor: color }
  }
  if ((code >= 30 && code <= 39) || (code >= 90 && code <= 97)) {
    return { ...style, color: code === 39 ? undefined : paletteColor(code < 90 ? code - 30 : code - 82) }
  }
  if ((code >= 40 && code <= 49) || (code >= 100 && code <= 107)) {
    const color = code === 49 ? undefined : paletteColor(code < 100 ? code - 40 : code - 92)
    return { ...style, backgroundColor: color && `color-mix(in oklab, ${color} 20%, transparent)` }
  }
  return style
}

/** Show the colored output of a command. Links, cursor moves, and other sequences are removed. */
export function AnsiText({ children }: { children: string }) {
  let style: CSSProperties = {}
  return children
    .replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[\d;:?]*[A-Za-ln-z]|\r/g, '')
    .split(/\x1b\[([\d;:]*)m/)
    .map((part, index) => {
      if (index % 2) {
        const codes = part.replace(/([34]8:2):\d*:(?=\d+:\d+:\d+)/, '$1:').split(/[;:]/).map(Number)
        while (codes.length) style = applyCode(style, codes)
        return null
      }
      return part && <span key={index} style={style}>{part}</span>
    })
}
