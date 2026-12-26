import type { LanguageName } from 'sugar-high'
import { languageConfig } from '../code/default'
import { Diff as CoreDiff, type DiffProps as CoreDiffProps } from './diff'

// Omit on each member keeps `before`/`after` and `patch` mutually exclusive.
type WithoutLang<Props> = Props extends unknown ? Omit<Props, 'lang'> : never

export type DiffProps = WithoutLang<CoreDiffProps> & {
  lang?: LanguageName
}

export function Diff({ lang, ...props }: DiffProps) {
  return <CoreDiff {...props} lang={languageConfig(lang, props.title)} />
}
