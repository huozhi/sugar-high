import { type HighlightOptions, type LanguageName } from 'sugar-high'
import { lang as canonicalLang, languages } from 'sugar-high/lang'
import {
  Code as CoreCode,
  ExactCode as CoreExactCode,
  getExtension,
  type CodeProps as CoreCodeProps,
} from './code'

export type CodeProps = Omit<CoreCodeProps, 'lang'> & {
  extension?: string
  lang?: LanguageName
  cx?: HighlightOptions['cx']
  mark?: HighlightOptions['mark']
  markLine?: HighlightOptions['markLine']
}

export function languageConfig(lang?: LanguageName, title?: string, extension?: string) {
  const resolvedLang = lang || canonicalLang(extension || getExtension(title)) || 'javascript'
  return languages.find(({ id }) => id === resolvedLang)?.config
}

export function Code({ extension, lang, title, ...props }: CodeProps) {
  return <CoreCode {...props} title={title} lang={languageConfig(lang, title, extension)} />
}

/** The editor's highlighted layer, which must match its textarea line for line. */
export function ExactCode({ extension, lang, title, ...props }: CodeProps) {
  return <CoreExactCode {...props} title={title} lang={languageConfig(lang, title, extension)} />
}
