'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { Code } from '@sugar-high/react'
import { LIVE_EDITOR_THEME_PRESETS as options } from '../live-editor-presets'
import type { Theme, ThemePalette } from '@sugar-high/react/themes'
import { scrollItemScale } from './scroll-effects'
import { DemoCard } from '../react/demo-card'
import './react-themes.css'

const ThemeContext = createContext<{
  id: string
  palette: ThemePalette
  dark: boolean
  setId: (id: string) => void
  setDark: (dark: boolean) => void
} | null>(null)

export function useReactTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('React theme previews need ReactThemeProvider')
  return value
}

export function ReactThemeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState('taffy')
  const [dark, setDark] = useState(false)
  const selected = options.find(option => option.id === id)!
  const palette: ThemePalette = 'light' in selected.theme ? selected.theme[dark ? 'dark' : 'light'] : selected.theme
  const style = {
    '--demo-foreground': palette.foreground,
    '--demo-background': palette.background,
    '--demo-muted': palette.comment ?? palette.foreground,
    '--demo-highlight': palette.lineHighlight ?? `color-mix(in srgb, ${palette.foreground} 8%, transparent)`,
  } as CSSProperties

  return (
    <ThemeContext.Provider value={{ id, palette, dark, setId, setDark }}>
      <div className="react-theme-preview" style={style}>{children}</div>
    </ThemeContext.Provider>
  )
}

export function ReactThemePicker({ label }: { label?: string }) {
  const { id, dark, setId, setDark } = useReactTheme()
  return <ThemePicker id={id} dark={dark} setId={setId} setDark={setDark} label={label} />
}

type ThemePickerProps = {
  id: string
  dark: boolean
  setId: (id: string) => void
  setDark: (dark: boolean) => void
  label?: string
}

export function ThemeSelect({ id, dark, setId, setDark, label = 'Preview theme' }: ThemePickerProps) {
  return (
    <div className="theme-select">
      <select aria-label={label} value={id} onChange={event => setId(event.target.value)}>
        {options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
      </select>
      <ThemeMode theme={options.find(option => option.id === id)!.theme} dark={dark} setDark={setDark} />
    </div>
  )
}

function ThemeMode({ theme, dark, setDark }: { theme: Theme; dark: boolean; setDark: (dark: boolean) => void }) {
  return (
    <button
      type="button"
      className="live-editor__appearance-toggle react-theme-picker__mode"
      aria-label={dark && 'light' in theme ? 'Use light code theme' : 'Use dark code theme'}
      aria-pressed={dark && 'light' in theme}
      title={'light' in theme ? (dark ? 'Light theme' : 'Dark theme') : 'Light theme only'}
      disabled={!('light' in theme)}
      onClick={() => setDark(!dark)}
    >
      <span aria-hidden="true" />
    </button>
  )
}

export function ThemePicker({ guideHref, id, dark, setId, setDark, label = 'Preview theme' }: ThemePickerProps & { guideHref?: string }) {
  const repeatedOptions = Array.from({ length: 5 }, () => options).flat()
  const swatches = useRef<HTMLDivElement>(null)
  const [scrollPosition, setScrollPosition] = useState(() =>
    options.length * 2 + options.findIndex(option => option.id === id)
  )
  const activeIndex = Math.round(scrollPosition)
  // The id the scroll position already shows. Theme changes made by scrolling must not
  // move the strip again, or a late effect fights native snapping (seen in iOS webviews).
  const scrolledId = useRef(id)
  const setIdRef = useRef(setId)
  setIdRef.current = setId
  const center = useCallback((target: string) => {
    // A resize can still be reported after the strip is removed, when leaving the page.
    const element = swatches.current
    if (!element) return
    element.scrollLeft = (options.length * 2 + options.findIndex(option => option.id === target)) * 30
    setScrollPosition(element.scrollLeft / 30)
  }, [])
  useEffect(() => {
    if (scrolledId.current === id) return
    scrolledId.current = id
    center(id)
  }, [id, center])
  useEffect(() => {
    const element = swatches.current!
    let frame = 0
    let width = 0
    const update = () => {
      const cycle = options.length * 30
      let position = element.scrollLeft
      if (position < cycle || position >= cycle * 4) {
        position = cycle * 2 + ((position % cycle) + cycle) % cycle
        element.scrollLeft = position
      }
      setScrollPosition(position / 30)
      const next = repeatedOptions[Math.round(position / 30)].id
      if (scrolledId.current !== next) {
        scrolledId.current = next
        setIdRef.current(next)
      }
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(([entry]) => {
      // Mobile browser chrome changes height while scrolling; only re-center on width changes.
      if (entry.contentRect.width === width) return
      width = entry.contentRect.width
      center(scrolledId.current)
    })
    observer.observe(element)
    element.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      element.removeEventListener('scroll', onScroll)
    }
  }, [center])
  const selected = options.find(option => option.id === id)!
  return (
    <div className="react-theme-picker">
      <span className="react-theme-picker__name" aria-live="polite">
        {guideHref ? <a href={guideHref} title="View theme usage">{selected.label}</a> : selected.label}
      </span>
      <div className="react-theme-picker__swatches scroll-edge-fade" role="group" aria-label={label} ref={swatches}>
        {repeatedOptions.map((option, index) => {
          const palette = 'light' in option.theme ? option.theme[dark ? 'dark' : 'light'] : option.theme
          const colors = [palette.keyword, palette.string, palette.class].map(color => color ?? palette.foreground)
          return (
            <button
              key={index}
              type="button"
              className="react-theme-picker__swatch"
              aria-label={option.label}
              aria-pressed={activeIndex === index}
              title={option.label}
              onClick={() => {
                swatches.current!.scrollLeft = index * 30
              }}
              style={{
                background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]} 50%, ${colors[2]})`,
                transform: `scale(${scrollItemScale(index, scrollPosition)})`,
              }}
            />
          )
        })}
      </div>
      <ThemeMode theme={selected.theme} dark={dark} setDark={setDark} />
    </div>
  )
}

export function ThemedCode(props: ComponentProps<typeof Code>) {
  const { palette } = useReactTheme()
  return <Code {...props} theme={palette} />
}

export function ThemeUsage() {
  const { id } = useReactTheme()
  const source = `import { Editor } from '@sugar-high/react'
import { ${id} } from '@sugar-high/react/themes'

<Editor theme={${id}} value={source} onChange={setSource} />`
  return (
    <DemoCard title="editor-theme.tsx">
      <ThemedCode lang="typescript">{source}</ThemedCode>
    </DemoCard>
  )
}

export function ThemeNames() {
  return (
    <details className="react-theme-names docs-details">
      <summary>All themes</summary>
      <p>{options.map(option => option.label).join(', ')}.</p>
    </details>
  )
}
