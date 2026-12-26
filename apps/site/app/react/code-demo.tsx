'use client'

import { useState } from 'react'
import type { LanguageName } from 'sugar-high'
import { LanguageScroller } from '../components/language-scroller'
import { LANGUAGE_EXAMPLES } from '../language-examples'
import { ThemedCode } from '../components/react-themes'
import { Switch } from './switch'

// The example shows the props that render it.
function codeBlockExample(typed: boolean, focus: boolean) {
  return `import { Code } from '@sugar-high/react'
import { taffy } from '@sugar-high/react/themes'

export function Preview({ source }${typed ? ': { source: string }' : ''}) {
  return (
    <section>
      <Code
        title="example.js"
        lang="javascript"
        theme={taffy}
        controls
        lineNumbers
        ${focus ? 'focusLines={[[7, 16]]}' : 'highlightLines={[[7, 16]]}'}
      >
        {source}
      </Code>
    </section>
  )
}`
}

export function CodeDemo() {
  const [language, setLanguage] = useState<LanguageName>('typescript')
  const [focus, setFocus] = useState(false)
  const isJavaScript = language === 'javascript' || language === 'typescript'
  const source = isJavaScript ? codeBlockExample(language === 'typescript', focus) : LANGUAGE_EXAMPLES[language]
  const lines: [number, number][] = isJavaScript ? [[7, 16]] : focus ? [[1, 3]] : language === 'diff' ? [] : [[1, 1]]

  return (
    <div className="react-code-demo">
      <LanguageScroller initialLanguage="typescript" onChange={setLanguage} />
      <div className="product-card">
        <div className="product-card__bar">
          <Switch label="Marked lines" options={['highlight', 'focus']} value={focus ? 'focus' : 'highlight'}
            onChange={value => setFocus(value === 'focus')} />
        </div>
        <div className="react-code-scroll" key={language} tabIndex={0} role="region" aria-label={`${language} code example`}>
          <ThemedCode
            className="react-code-preview"
            lang={language}
            lineNumbers
            padding="8px"
            wrapLongLines={false}
            {...(focus ? { focusLines: lines } : { highlightLines: lines })}
          >
            {source}
          </ThemedCode>
        </div>
      </div>
    </div>
  )
}
