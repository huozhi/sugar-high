import { lang, languages } from 'sugar-high/lang'
import { fileExtensionForHighlight } from './github-source'
import { LANGUAGE_EXAMPLES } from './language-examples'

export const SYNTAX_PRESET_SELECT_OPTIONS: readonly {
  value: string
  label: string
}[] = languages.map(({ id, extension }) => ({
  value: extension,
  label: id,
}))

function languageForExtension(extension: string | undefined) {
  const name = lang(extension || '')
  return languages.find(({ id }) => id === name)
}

export function presetHighlightExtensionFromPath(
  repoRelativePath: string
): string | undefined {
  return languageForExtension(fileExtensionForHighlight(repoRelativePath))?.extension
}

/** Current `fileExtension` state → the preferred extension used by `<select>`. */
export function syntaxPresetSelectValue(
  extension: string | undefined
): string {
  return languageForExtension(extension)?.extension || 'js'
}

export function fileExtensionFromSyntaxSelect(
  selectValue: string
): string | undefined {
  return lang(selectValue) === 'javascript' ? undefined : selectValue
}

export function exampleFromSyntaxSelect(selectValue: string) {
  const language = languageForExtension(selectValue)
  if (!language) return undefined
  return {
    code: LANGUAGE_EXAMPLES[language.id],
    filename: language.id === 'dockerfile' ? 'Dockerfile' : `example.${language.extension}`,
  }
}
