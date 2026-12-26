'use client'

import { useState } from 'react'
import { Code, Editor, FileTree } from '@sugar-high/react'
import { useReactTheme } from '../components/react-themes'

const initialFiles: Record<string, string> = {
  'src/index.tsx': `import { useState } from 'react'
import { Editor, FileTree } from '@sugar-high/react'
import { initialFiles } from './files'

export default function App() {
  const [files, setFiles] = useState(initialFiles)
  const [path, setPath] = useState('src/index.tsx')

  return (
    <>
      <FileTree
        paths={Object.keys(files)}
        activeFile={path}
        onActiveFileChange={setPath}
      />
      <Editor
        title={path}
        value={files[path]}
        onChange={code => setFiles({ ...files, [path]: code })}
      />
    </>
  )
}`,
  'src/files.ts': `export const initialFiles: Record<string, string> = {
  'src/index.tsx': 'console.log("hello world")',
}`,
  'src/components/button.tsx': `import type { ReactNode } from 'react'

export function Button({ children }: { children: ReactNode }) {
  return <button onClick={() => alert('Hello!')}>{children}</button>
}`,
  'src/styles.css': `button {
  border: 1px solid currentColor;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
}`,
  'package.json': `{
  "name": "hello-world",
  "private": true
}`,
}

export function FileTreeDemo() {
  const { palette } = useReactTheme()
  const [files, setFiles] = useState(initialFiles)
  const [activeFile, setActiveFile] = useState('src/index.tsx')
  const [readOnly, setReadOnly] = useState(false)
  const code = files[activeFile]

  return (
    <div className="product-card react-demo filetree-demo" data-mode={readOnly ? 'code' : 'editor'}>
      <div className="product-card__bar">
        <span className="product-card__title">{activeFile}</span>
      </div>
      <div className="react-demo__files">
        <FileTree paths={Object.keys(files)} activeFile={activeFile}
          onActiveFileChange={setActiveFile} theme={palette} />
        <div className="react-demo__document" style={{ background: palette.background, color: palette.foreground }}>
          {readOnly ? (
            <Code className="filetree-demo__source" extension={activeFile.split('.').pop()}
              controls={false} fontSize="var(--docs-code-font-size)" theme={palette} lineNumbers>{code}</Code>
          ) : (
            <Editor className="filetree-demo__source" title={null} extension={activeFile.split('.').pop()}
              theme={palette} fontSize="var(--docs-code-font-size)" fontFamily="ui-monospace, monospace" controls={false} value={code} lineNumbers
              textareaProps={{ 'aria-label': `Edit ${activeFile}` }}
              onChange={text => setFiles(current => ({ ...current, [activeFile]: text }))} />
          )}
        </div>
      </div>
      <div className="react-demo__status">
        <div className="react-demo__settings">
          <label><input type="checkbox" checked={readOnly} onChange={event => setReadOnly(event.target.checked)} />read only</label>
        </div>
        <span>{code.split('\n').length} lines · {code.length} characters</span>
      </div>
    </div>
  )
}
