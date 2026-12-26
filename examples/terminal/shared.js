import { ansi } from 'sugar-high/ansi'
import { parse } from 'sugar-high/core'
import { lang, languages } from 'sugar-high/lang'

/** Color code by language name, alias, or file extension. Unknown languages stay plain. */
export function color(code, name) {
  const id = lang(name) ?? 'plaintext'
  return ansi(parse(code, languages.find(language => language.id === id).config))
}

export const style = (sgr, text) => `\x1b[${sgr}m${text}\x1b[0m`

/** Remove control characters, so input cannot move the cursor or clear the screen. */
export const clean = text => text.replace(/[\0-\x08\x0b-\x1f\x7f-\x9f]/g, '')

/** Columns that text takes up. Chinese, Japanese, Korean, and emoji take two. */
export function width(text) {
  let columns = 0
  for (const { segment } of new Intl.Segmenter().segment(text)) {
    columns += /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Emoji_Presentation}/u.test(segment) ? 2 : 1
  }
  return columns
}
