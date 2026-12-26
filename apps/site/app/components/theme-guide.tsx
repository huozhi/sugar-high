'use client'

import { useState, type CSSProperties } from 'react'
import { Code } from '@sugar-high/react'
import { LIVE_EDITOR_THEME_PRESETS, plateToShVarMap, themeCss, type ThemePreset } from '../live-editor-presets'
import { CommandBlock } from './command-block'
import { CopyButton } from './copy-button'
import { ThemeSelect } from './react-themes'
import './theme-guide.css'

const tabs = ['React', 'CSS', 'Tailwind CSS', 'Terminal'] as const
type Mode = 'light' | 'dark'

function paletteName(preset: ThemePreset, mode: Mode) {
  return preset.colorsDark ? `${preset.id}.${mode}` : preset.id
}

function terminalExample(preset: ThemePreset, mode: Mode) {
  return `import { ansi } from 'sugar-high/ansi'
import { parse } from 'sugar-high/core'
import * as typescript from 'sugar-high/lang/typescript'
import { ${preset.id} } from 'sugar-high/themes'

const code = parse(source, typescript)
console.log(ansi(code, { colors: ${paletteName(preset, mode)} }))`
}

function reactExample(preset: ThemePreset, mode: Mode) {
  const theme = paletteName(preset, mode)
  return `import { Code } from '@sugar-high/react'
import { ${preset.id} } from '@sugar-high/react/themes'

<Code theme={${theme}} lang="typescript">
  {source}
</Code>`
}

export function ThemeGuide({ preset, mode, onThemeChange, onModeChange }: {
  preset: ThemePreset
  mode: Mode
  onThemeChange: (index: number) => void
  onModeChange: (mode: Mode) => void
}) {
  const [tab, setTab] = useState<(typeof tabs)[number]>('React')
  const dark = mode === 'dark'
  const palette = dark && preset.colorsDark ? preset.colorsDark : preset.colors
  const script = tab === 'React' || tab === 'Terminal'
  const snippet = script
    ? (tab === 'React' ? reactExample : terminalExample)(preset, mode)
    : themeCss(preset, dark, tab === 'Tailwind CSS')

  return (
    <section id="themes" className="theme-guide" aria-labelledby="themes-title">
      <div className="install-banner__section-title">
        <h2 id="themes-title">Themes</h2>
      </div>
      <div className="theme-guide__controls">
        <div role="tablist" aria-label="Theme usage">
          {tabs.map((name, index) => (
            <button
              key={name}
              id={`theme-tab-${index}`}
              role="tab"
              aria-selected={tab === name}
              aria-controls="theme-example"
              tabIndex={tab === name ? 0 : -1}
              onClick={() => setTab(name)}
              onKeyDown={event => {
                const next = {
                  ArrowLeft: (index + tabs.length - 1) % tabs.length,
                  ArrowRight: (index + 1) % tabs.length,
                  Home: 0,
                  End: tabs.length - 1,
                }[event.key]
                if (typeof next !== 'number') return
                event.preventDefault()
                setTab(tabs[next])
                document.getElementById(`theme-tab-${next}`)?.focus()
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <ThemeSelect
          label="Example theme"
          id={preset.id}
          dark={dark}
          setId={id => onThemeChange(LIVE_EDITOR_THEME_PRESETS.findIndex(theme => theme.id === id))}
          setDark={enabled => onModeChange(enabled ? 'dark' : 'light')}
        />
      </div>
      <div id="theme-example" role="tabpanel" aria-labelledby={`theme-tab-${tabs.indexOf(tab)}`} tabIndex={0}>
        <div className="install-banner__code" style={plateToShVarMap(palette) as CSSProperties}>
          <Code lang={script ? 'typescript' : 'css'} wrapLongLines={false}>{snippet}</Code>
          <CopyButton codeSnippet={snippet} aria-label={`Copy ${preset.label} ${tab} example`} />
        </div>
        {tab === 'React' ? (
          <p>Pass the theme to <code>Code</code> or <code>Editor</code>.{preset.colorsDark && <> Use <code>{preset.id}</code> to follow the CSS color scheme.</>}</p>
        ) : tab === 'Terminal' ? (
          <p>Leave out <code>colors</code> to use the terminal&rsquo;s own colors.</p>
        ) : (
          <p>Apply <code>{preset.className}</code> to your code wrapper.
            {tab === 'Tailwind CSS' && <> <a href="/themes/sugar-high.tailwind.css" download>Download the Tailwind variable recipe</a>.</>}
          </p>
        )}
        {tab === 'CSS' && (
          <details className="docs-details">
            <summary>Download {preset.label} CSS</summary>
            <CommandBlock command={`curl -fsSL https://sugar-high.vercel.app/themes/${preset.file} -o ${preset.file}`} />
            <p>Import <a href={`/themes/${preset.file}`} download>{preset.file}</a> in your app.{preset.colorsDark && <> Set <code>data-theme="dark"</code> on the wrapper for dark mode.</>}</p>
          </details>
        )}
      </div>
      <details className="docs-details">
        <summary>All themes</summary>
        <p>Download a stylesheet for your project.</p>
        <ul>
          {LIVE_EDITOR_THEME_PRESETS.map(theme => (
            <li key={theme.id}>
              <a href={`/themes/${theme.file}`} download>{theme.label}</a>
              {!theme.colorsDark && ' (light only)'}
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
