import type { TokenType } from './core.js'

type ThemeToken = Exclude<TokenType, 'break' | 'space'>

export type ThemePalette = Readonly<
  {
    background: string
    foreground: string
    caret?: string
    title?: string
    control?: string
    lineNumber?: string
    lineHighlight?: string
  } & Partial<Record<ThemeToken, string>>
>

export type Theme =
  | ThemePalette
  | Readonly<{
      light: ThemePalette
      dark: ThemePalette
    }>

/** Built-in palettes color every token type. */
type Palette = ThemePalette & Readonly<Record<ThemeToken, string>>
type PairedTheme = Readonly<{ light: Palette; dark: Palette }>
type FullPalette = Required<ThemePalette>

export const taffy: PairedTheme
export const vercel: Readonly<{ light: FullPalette; dark: FullPalette }>
export const vscode: PairedTheme
export const oneDarkPro: PairedTheme
export const monokai: PairedTheme
export const minimal: PairedTheme
export const gruvbox: PairedTheme
export const tokyoNight: PairedTheme
export const nordLight: Palette
export const softMinimal: Palette
