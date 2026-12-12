'use client'

import {
  useContext,
  useMemo,
  useState,
  type CSSProperties,
} from 'react'
import { ThemeGuide } from './theme-guide'
import { CommandBlock } from './command-block'
import { CopyButton } from './copy-button'
import { Code } from '@sugar-high/react'
import { languages } from 'sugar-high/lang'
import './install-banner.css'
import Link from 'next/link'
import {
  LIVE_EDITOR_THEME_PRESETS,
  plateToDocsUiVarMap,
  plateToShVarMap,
} from '../live-editor-presets'
import { SyntaxThemeContext } from '../syntax-theme-context'

const languageLabels: Record<string, string> = {
  javascript: 'JavaScript, JSX',
  typescript: 'TypeScript, TSX',
  css: 'CSS, SCSS',
  python: 'Python',
  c: 'C',
  go: 'Go',
  java: 'Java',
  rust: 'Rust',
  json: 'JSON, JSONC',
  diff: 'Diff, patch',
  shell: 'Shell, Bash, Zsh',
  cpp: 'C++',
  csharp: 'C#',
  sql: 'SQL',
  html: 'HTML, XML',
  vue: 'Vue',
  svelte: 'Svelte',
  yaml: 'YAML',
  markdown: 'Markdown, MDX',
  plaintext: 'Plain text',
  ruby: 'Ruby',
  kotlin: 'Kotlin, Kotlin Script',
  swift: 'Swift',
  php: 'PHP',
  toml: 'TOML',
  powershell: 'PowerShell',
  dockerfile: 'Dockerfile',
  graphql: 'GraphQL',
  hcl: 'HCL, Terraform',
  zig: 'Zig',
  lua: 'Lua',
  elixir: 'Elixir',
}

const lineHighlightCss = `\
.sh__line:nth-child(5),
.sh__line--highlighted {
  background: #fff8c5;
}`

const presetByTitleExample = `\
import { highlight } from 'sugar-high'
import { lang } from 'sugar-high/lang'

highlight('const ready = true') // JavaScript is the default
highlight('print("hi")', { lang: 'python' }) // canonical name
highlight('name: sugar-high', { lang: lang('yml') }) // yml → yaml`

const agentSkillCommand = 'npx skills add huozhi/sugar-high --skill sugar-high'

export default function InstallBanner() {
  const [languagesOpen, setLanguagesOpen] = useState(false)
  const { themeIndex, setThemeIndex, previewMode, setPreviewMode } = useContext(SyntaxThemeContext)!
  const preset = LIVE_EDITOR_THEME_PRESETS[themeIndex]
  const bannerTheme = preset.colorsDark ? previewMode : 'light'
  const colors = bannerTheme === 'dark' && preset.colorsDark ? preset.colorsDark : preset.colors
  const chromeVars = useMemo(() => plateToDocsUiVarMap(preset.colors), [preset])
  const codeShVars = useMemo(() => plateToShVarMap(colors), [colors])

  return (
    <div
      className="install-banner"
      data-install-theme={bannerTheme}
      style={chromeVars as CSSProperties}
    >
      <style>
        {`
        .install-banner__code [data-codice-header] {
          display: none;
        }
        `}
      </style>
      <div className="container-960">
        <div className="install-banner__section-title">
          <h2>Basics</h2>
        </div>
        <div className="install-banner__block">
          <h2>Line highlighting</h2>
          <p>
            Each line is a <code>.sh__line</code>, so target lines with CSS selectors or a custom
            line class.
          </p>
        </div>
        <div
          className="install-banner__code"
          style={codeShVars as CSSProperties}
        >
          <Code title='line-highlight.css' lang="css" markLine={line => {
            if (line.index < 2) line.className += ' sh__line--highlighted'
          }}>
            {lineHighlightCss}
          </Code>
          <CopyButton codeSnippet={lineHighlightCss} />
        </div>

        <div className="install-banner__block install-banner__language-description">
          <h2>Languages</h2>
          <p>
            Sugar High includes <a
              className="install-banner__language-toggle"
              href="#all-languages"
              aria-controls="all-languages"
              aria-expanded={languagesOpen}
              onClick={event => {
                event.preventDefault()
                setLanguagesOpen(open => !open)
              }}
            ><strong>{languages.length} languages</strong></a> out of the box—no extra grammars or setup required.
            JavaScript and JSX work by default.
          </p>
          <p>
            Use <code>lang()</code> to resolve filenames, extensions, and aliases to a language name.
          </p>
        </div>
        <div
          className="install-banner__code"
          style={codeShVars as CSSProperties}
        >
          <Code title="presets.js" markLine={line => {
            if (line.index === 1) line.className += ' sh__line--highlighted'
          }}>
            {presetByTitleExample}
          </Code>
          <CopyButton codeSnippet={presetByTitleExample} />
        </div>
        <details
          id="all-languages"
          className="install-banner__languages docs-details"
          open={languagesOpen}
          onToggle={event => setLanguagesOpen(event.currentTarget.open)}
        >
          <summary>All languages</summary>
          <table>
            <thead><tr><th scope="col">Value</th><th scope="col">Language &amp; relatives</th></tr></thead>
            <tbody>
              {languages.map(language => (
                <tr key={language.id}>
                  <th scope="row"><code>{language.id}</code></th>
                  <td>{languageLabels[language.id] ?? language.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <ThemeGuide preset={preset} mode={bannerTheme} onThemeChange={setThemeIndex} onModeChange={setPreviewMode} />
        <div className="install-banner__section-title">
          <h2>Solution</h2>
        </div>
        <div className="install-banner__block install-banner__solution-item">
          <h2>React Components</h2>
          <p>
            <Link href="/react"><code>@sugar-high/react</code></Link> provides {`<Editor /> & <Code />`} to present or edit highlighted code,
            with built-in themes and custom token colors.
          </p>
        </div>
        <div className="install-banner__block install-banner__solution-item">
          <h2>Remark plugin</h2>
          <p>
            Use <Link href="/remark"><code>@sugar-high/remark</code></Link> with{' '}
            <a href="https://remark.js.org/">remark</a> to highlight fenced code blocks in Markdown.
          </p>
        </div>
        <div className="install-banner__block install-banner__solution-item">
          <h2>Agent skill</h2>
          <p>
            Give an AI coding agent Sugar High’s React, Remark, language, and customization API
            guidance with the Skills CLI.
          </p>
        </div>
        <CommandBlock command={agentSkillCommand} />
      </div>
    </div>
  )
}
