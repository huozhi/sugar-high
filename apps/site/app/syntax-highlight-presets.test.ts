import { describe, expect, it } from 'vitest'
import { lang, languages } from 'sugar-high/lang'
import {
  fileExtensionFromSyntaxSelect,
  presetHighlightExtensionFromPath,
  syntaxPresetSelectValue,
} from './syntax-highlight-presets'

describe('GitHub playground language selection', () => {
  it.each(languages)('selects $id for its preferred filename', ({ id, extension }) => {
    const path = id === 'dockerfile' ? 'build/Dockerfile' : `src/file.${extension}`
    const loaded = presetHighlightExtensionFromPath(path)
    expect(syntaxPresetSelectValue(loaded)).toBe(extension)
    expect(lang(loaded || 'js')).toBe(id)
  })

  it.each([
    ['.github/workflows/test.yml', 'yaml'],
    ['packages/sugar-high/lib/core.d.ts', 'ts'],
    ['package.json', 'json'],
    ['components/App.TSX', 'ts'],
    ['build/DOCKERFILE', 'dockerfile'],
    ['theme.module.scss', 'css'],
    ['settings.JSONC', 'json'],
    ['src/main.cc', 'cpp'],
  ])('uses the preferred extension for %s', (path, expected) => {
    const loaded = presetHighlightExtensionFromPath(path)
    expect(syntaxPresetSelectValue(loaded)).toBe(expected)
    expect(loaded).toBe(expected)
  })

  it.each(['unknown.xyz', 'LICENSE', '.ts', 'src.ts/file', 'style.sass', 'style.less'])(
    'defaults to JavaScript for %s',
    (path) => {
      const loaded = presetHighlightExtensionFromPath(path)
      expect(syntaxPresetSelectValue(loaded)).toBe('js')
      expect(loaded).toBeUndefined()
    }
  )

  it.each(languages)('preserves manual selection of $id', ({ extension }) => {
    const selected = fileExtensionFromSyntaxSelect(extension)
    expect(syntaxPresetSelectValue(selected)).toBe(extension)
  })
})
