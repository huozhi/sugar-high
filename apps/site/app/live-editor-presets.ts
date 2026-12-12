import * as themes from '@sugar-high/react/themes'
import type { ThemePalette } from '@sugar-high/react/themes'
import catalog from '../public/themes/index.json'

export const LIVE_EDITOR_THEME_PRESETS = catalog.map(({ id: slug, label, file, className }) => {
  const id = slug.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()) as keyof typeof themes
  const theme = themes[id]
  return {
    id,
    label,
    file,
    className,
    theme,
    colors: 'light' in theme ? theme.light : theme,
    colorsDark: 'dark' in theme ? theme.dark : undefined,
  }
})

export type ThemePreset = (typeof LIVE_EDITOR_THEME_PRESETS)[number]

const tokens = [
  'class', 'identifier', 'sign', 'string', 'keyword', 'comment',
  'jsxliterals', 'entity', 'property',
] as const

export function plateToShVarMap(colors: ThemePalette): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const token of tokens) vars[`--sh-${token}`] = colors[token] ?? colors.foreground
  return vars
}

export function plateToDocsUiVarMap(colors: ThemePalette) {
  return {
    '--docs-ui-primary': colors.identifier,
    '--docs-ui-secondary': colors.sign,
    '--docs-ui-muted': colors.comment,
    '--docs-ui-link': colors.comment,
    '--docs-ui-link-hover': colors.keyword,
    '--docs-ui-accent': colors.keyword,
    '--docs-ui-positive': colors.string,
    '--docs-ui-negative': colors.keyword,
  }
}

export function themeCss(preset: ThemePreset, dark: boolean, tailwind = false) {
  const palette = dark && preset.colorsDark ? preset.colorsDark : preset.colors
  const indent = tailwind ? '  ' : ''
  const variables = Object.entries(plateToShVarMap(palette))
    .map(([name, value]) => `${indent}  ${name}: ${value};`)
    .join('\n')
  const rule = `${indent}.${preset.className} {
${tailwind ? '    @apply font-mono;\n' : ''}${variables}
${indent}}`
  return tailwind ? `@import 'tailwindcss';\n\n@layer components {\n${rule}\n}` : rule
}
