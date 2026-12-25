import { deflateRawSync, inflateRawSync } from 'node:zlib'

// Array positions are part of image URLs in existing pull requests. Only append.
export const TOKEN_TYPES = [
  'identifier', 'keyword', 'string', 'class', 'property', 'entity',
  'jsxliterals', 'sign', 'comment', 'break', 'space',
] as const

/** Token type index, text, and whether this run changed. */
export type Run = [type: number, text: string, changed: 0 | 1]
/** `null` marks omitted lines. */
export type Line = Run[] | null
export type VisualDiff = { lang: string, before: Line[], after: Line[] }

/** Longest accepted `d` parameter. Keeps the URL within the limits of GitHub's image proxy. */
export const MAX_DATA_LENGTH = 3000
const MAX_JSON_LENGTH = 64 * 1024

export function encodeDiff({ lang, before, after }: VisualDiff): string {
  return deflateRawSync(JSON.stringify([lang, before, after]), { level: 9 }).toString('base64url')
}

function isLine(line: unknown): line is Line {
  return line === null || (Array.isArray(line) && line.every(run =>
    Array.isArray(run) && run.length === 3 && Object.hasOwn(TOKEN_TYPES, run[0]) &&
    typeof run[1] === 'string' && (run[2] === 0 || run[2] === 1)))
}

/** Decode untrusted URL data. Returns `undefined` for anything `encodeDiff` would not produce. */
export function decodeDiff(data: string): VisualDiff | undefined {
  if (!data || data.length > MAX_DATA_LENGTH) return undefined
  try {
    const json = inflateRawSync(Buffer.from(data, 'base64url'), { maxOutputLength: MAX_JSON_LENGTH })
    const value: unknown = JSON.parse(json.toString())
    if (!Array.isArray(value) || value.length !== 3) return undefined
    const [lang, before, after] = value
    if (typeof lang !== 'string' || ![before, after].every(side => Array.isArray(side) && side.every(isLine))) {
      return undefined
    }
    return { lang, before, after }
  } catch {
    return undefined
  }
}

const FONT_SIZE = 13
const CHAR = 7.8
const LINE = 20
const PAD = 16
const HEADER = 34
const SIDE_BY_SIDE_COLUMNS = 56

const escape = (text: string) => text
  // XML 1.0 has no representation for these, even escaped.
  .replace(/[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]|\p{Surrogate}/gu, '\ufffd')
  .replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`)

const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' })
const wide = /\p{Extended_Pictographic}|[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/u
const columns = (text: string) => {
  let count = 0
  for (const { segment } of segmenter.segment(text)) count += wide.test(segment) ? 2 : 1
  return count
}
const expandTabs = (text: string) => text.replaceAll('\t', '  ')
const lineColumns = (line: Line) =>
  line ? line.reduce((sum, run) => sum + columns(expandTabs(run[1])), 0) : 1

function renderPanel(title: string, side: Line[], kind: string, x: number, y: number, width: number) {
  let body = `<text class="title" x="${x + PAD}" y="${y + 22}">${escape(title)}</text>`
  side.forEach((line, index) => {
    const top = y + HEADER + index * LINE
    const baseline = top + 14
    if (!line) {
      body += `<text class="title" x="${x + PAD}" y="${baseline}">⋯</text>`
      return
    }
    let left = x + PAD
    for (const [type, value, changed] of line) {
      const text = expandTabs(value)
      const runWidth = +(columns(text) * CHAR).toFixed(1)
      if (changed) {
        body += `<rect class="${kind}" x="${left.toFixed(1)}" y="${top}" width="${runWidth}" height="${LINE - 1}" rx="3"/>`
      }
      if (text.trim()) {
        // textLength keeps columns aligned whichever monospace font the viewer has.
        body += `<text class="t${type}" x="${left.toFixed(1)}" y="${baseline}" textLength="${runWidth}" xml:space="preserve">${escape(text)}</text>`
      }
      left += runWidth
    }
  })
  return `<rect class="panel" x="${x + 0.5}" y="${y + 0.5}" width="${width - 1}" height="${panelHeight(side) - 1}" rx="8"/>${body}`
}

const panelHeight = (side: Line[]) => HEADER + side.length * LINE + PAD / 2

const palettes = {
  light: ['#354150', '#f47067', '#00a99a', '#8d85ff', '#4e8fdf', '#665ac7', '#bf7db6', '#8996a3', '#a19595'],
  dark: ['#d4d4d4', '#ffada8', '#88bbb6', '#7eb5ff', '#79c0ff', '#b7adff', '#d2a8ff', '#8b949e', '#8b8b8b'],
}
const themeCss = (colors: string[], surface: string, border: string, before: string, after: string) =>
  `.panel{fill:${surface};stroke:${border}}.title{fill:${colors[8]}}.before{fill:${before}}.after{fill:${after}}` +
  colors.map((color, type) => `.t${type}{fill:${color}}`).join('')
const css =
  `text{font:${FONT_SIZE}px ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;white-space:pre}` +
  themeCss(palettes.light, '#f6f6f6', '#d9dde2', '#ffd3cf', '#bdeccb') +
  `@media(prefers-color-scheme:dark){${themeCss(palettes.dark, '#25272d', '#3d4149', '#6b2f2f', '#24532f')}}`

export function renderDiff({ lang, before, after }: VisualDiff): string {
  const widest = Math.max(20, ...before.map(lineColumns), ...after.map(lineColumns))
  const panelWidth = Math.ceil(widest * CHAR) + PAD * 2
  const sideBySide = widest <= SIDE_BY_SIDE_COLUMNS
  const gap = 12
  const width = sideBySide ? panelWidth * 2 + gap : panelWidth
  const height = sideBySide
    ? Math.max(panelHeight(before), panelHeight(after))
    : panelHeight(before) + gap + panelHeight(after)
  const second = sideBySide ? [panelWidth + gap, 0] : [0, panelHeight(before) + gap]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<style>${css}</style>` +
    renderPanel(`Before · ${lang}`, before, 'before', 0, 0, panelWidth) +
    renderPanel(`After · ${lang}`, after, 'after', second[0], second[1], panelWidth) +
    '</svg>'
}
