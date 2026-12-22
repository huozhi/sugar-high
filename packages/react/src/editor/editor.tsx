'use client'

import { useLayoutEffect, useRef, useState, forwardRef } from 'react'
import { CodeHeader, getExtension, getLineNumbersWidth } from '../code/code'
import { Code } from '../code/default'
import { fontSizeCss, ScopedStyle } from '../style'
import { themeStyle, type Theme } from '../theme'
import { css } from './css'
import type { HighlightOptions, LanguageName } from 'sugar-high'

type TextareaProps = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'children' | 'defaultValue' | 'value'
>

// A textarea counts each CRLF as one character.
function sourceRange(value: string, start: number, end: number) {
  let i = value.indexOf('\r\n')
  while (i >= 0 && i < end) {
    if (i < start) start++
    end++
    i = value.indexOf('\r\n', i + 2)
  }
  return { start, end }
}

// Keep the original line endings outside the native edit, and give inserted lines
// the ending the source uses first. The caret separates
// inserted text from the unchanged suffix, even when adjacent lines are empty.
function applyTextareaEdit(code: string, previous: string, next: string, caret: number) {
  let end = previous.length
  let nextEnd = next.length
  while (end > 0 && nextEnd > caret && previous[end - 1] === next[nextEnd - 1]) {
    end--
    nextEnd--
  }
  let start = 0
  while (start < end && start < caret && previous[start] === next[start]) start++
  const range = sourceRange(code, start, end)
  const before = code.slice(0, range.start)
  const lineEnding = /\r?\n/.exec(code)?.[0] ?? '\n'
  const after = next.slice(start, nextEnd).replace(/\n/g, lineEnding) + code.slice(range.end)
  // Encode a leading LF as CRLF so it stays separate from a preceding lone CR.
  if (before.endsWith('\r') && after.startsWith('\n')) return before + '\r' + after
  return before + after
}

export function indentCode(
  value: string,
  start: number,
  end: number,
  indent: string,
  outdent = false
) {
  const { start: selectionStart, end: selectionEnd } = sourceRange(value, start, end)
  if (!outdent && selectionStart === selectionEnd) {
    return {
      value: value.slice(0, selectionStart) + indent + value.slice(selectionEnd),
      selectionStart: start + indent.length,
      selectionEnd: end + indent.length,
    }
  }

  const firstLineStart =
    selectionStart === 0 ? 0 : value.lastIndexOf('\n', selectionStart - 1) + 1
  const lastSelectedPosition =
    selectionEnd > selectionStart && value[selectionEnd - 1] === '\n'
      ? selectionEnd - 1
      : selectionEnd
  const edits: { position: number; remove: number; insert: string }[] = []

  for (
    let position = firstLineStart;
    position <= lastSelectedPosition;
    position = value.indexOf('\n', position) + 1
  ) {
    let remove = 0
    if (outdent) {
      if (value.startsWith(indent, position)) remove = indent.length
      else {
        const whitespace = value.slice(position).match(/^[ \t]+/)?.[0] || ''
        remove = Math.min(whitespace.length, indent.length)
      }
    }
    edits.push({ position, remove, insert: outdent ? '' : indent })
    const newline = value.indexOf('\n', position)
    if (newline < 0 || newline >= lastSelectedPosition) break
    position = newline
  }

  // Indentation changes both coordinate systems by the same amount.
  const mapOffset = (offset: number, domOffset: number) => {
    let mapped = domOffset
    for (const edit of edits) {
      if (offset < edit.position) break
      if (offset <= edit.position + edit.remove) {
        mapped += edit.position - offset + edit.insert.length
        break
      }
      mapped += edit.insert.length - edit.remove
    }
    return mapped
  }

  let nextValue = value
  for (const edit of edits.slice().reverse()) {
    nextValue =
      nextValue.slice(0, edit.position) +
      edit.insert +
      nextValue.slice(edit.position + edit.remove)
  }

  return {
    value: nextValue,
    selectionStart: mapOffset(selectionStart, start),
    selectionEnd: mapOffset(selectionEnd, end),
  }
}

export type EditorProps = {
  title?: string | null
  value?: string
  defaultValue?: string
  controls?: boolean
  lineNumbers?: boolean
  lineNumbersWidth?: string
  startingLineNumber?: number
  wrapLongLines?: boolean
  padding?: string
  extension?: string
  lang?: LanguageName
  cx?: HighlightOptions['cx']
  mark?: HighlightOptions['mark']
  onChangeTitle?: (title: string) => void
  onChange?: (code: string) => void
  textareaRef?: React.Ref<HTMLTextAreaElement>
  textareaProps?: TextareaProps
  indent?: string
  theme?: Theme
  fontSize?: string | number
  fontFamily?: string
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>

type EditorCodeProps = Pick<
  React.ComponentProps<typeof Code>,
  | 'children'
  | 'title'
  | 'extension'
  | 'lang'
  | 'cx'
  | 'mark'
  | 'controls'
  | 'lineNumbers'
  | 'lineNumbersWidth'
  | 'startingLineNumber'
  | 'wrapLongLines'
  | 'padding'
>

type EditorInternalProps = EditorProps & {
  codeComponent?: React.ComponentType<EditorCodeProps>
}

const EditorImpl = forwardRef<HTMLDivElement, EditorInternalProps>(function Editor(
  {
    title,
    value,
    defaultValue = '',
    controls = true,
    lineNumbers = true,
    lineNumbersWidth,
    startingLineNumber = 1,
    wrapLongLines = true,
    extension,
    lang,
    cx,
    mark,
    padding,
    onChange,
    fontSize,
    fontFamily,
    onChangeTitle,
    textareaRef,
    textareaProps,
    indent = '  ',
    theme,
    codeComponent: CodeComponent = Code,
    style,
    ...props
  }: EditorInternalProps,
  ref: React.Ref<HTMLDivElement>
) {
  const [uncontrolledCode, setUncontrolledCode] = useState(defaultValue)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const selectionRef = useRef<{ start: number; end: number } | null>(null)
  const normalizedCode = useRef<string | null>(null)
  const composingRef = useRef(false)
  const code = value ?? uncontrolledCode
  const resolvedLineNumbersWidth = getLineNumbersWidth(
    code,
    lineNumbersWidth,
    startingLineNumber
  )

  function updateCode(textContent: string) {
    if (value === undefined) setUncontrolledCode(textContent)
    onChange?.(textContent)
  }

  function onInput(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const input = event.target
    let textContent = input.value
    const previous = normalizedCode.current
    if (previous !== null) {
      textContent = applyTextareaEdit(code, previous, textContent, input.selectionEnd)
      selectionRef.current = { start: input.selectionStart, end: input.selectionEnd }
    }
    textareaProps?.onChange?.(event)
    updateCode(textContent)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    textareaProps?.onKeyDown?.(event)
    if (
      event.defaultPrevented ||
      event.key !== 'Tab' ||
      event.currentTarget.readOnly ||
      composingRef.current ||
      event.nativeEvent.isComposing
    )
      return

    event.preventDefault()
    const result = indentCode(
      code,
      event.currentTarget.selectionStart,
      event.currentTarget.selectionEnd,
      indent,
      event.shiftKey
    )
    selectionRef.current = {
      start: result.selectionStart,
      end: result.selectionEnd,
    }
    updateCode(result.value)
  }

  useLayoutEffect(() => {
    if (!inputRef.current) return
    const input = inputRef.current
    normalizedCode.current = input.textLength === code.length ? null : input.value
    const selection = selectionRef.current
    if (!selection) return
    input.setSelectionRange(selection.start, selection.end)
    selectionRef.current = null
  }, [code])

  function setTextareaRef(node: HTMLTextAreaElement | null) {
    inputRef.current = node
    if (typeof textareaRef === 'function') textareaRef(node)
    else if (textareaRef) textareaRef.current = node
  }

  return (
    <div
      ref={ref}
      {...props}
      style={{
        '--sh-font-size': fontSizeCss(fontSize),
        '--sh-line-number-width': resolvedLineNumbersWidth || '2.5rem',
        '--sh-padding': padding ?? '1rem',
        '--sh-font-family': fontFamily ?? 'Consolas, Monaco, monospace',
        ...themeStyle(theme),
        ...style,
      } as React.CSSProperties}
      data-codice="editor"
      data-codice-editor
      data-sh="editor"
      data-sh-editor
      // DOM attributes for selecting the stateful editor easily.
      // e.g. [data-codice-line-numbers="true"]
      data-codice-title={title || ''}
      data-codice-controls={!!controls}
      data-codice-line-numbers={!!lineNumbers}
      data-sh-line-numbers={!!lineNumbers}
    >
      <ScopedStyle css={css} href="sugar-high-react-editor" />
      {/* Display the header outside of the matched textarea and code, by default display controls */}
      <CodeHeader title={title} controls={controls} onChangeTitle={onChangeTitle} />
      <div data-codice-content data-sh-content>
        {/* hide controls component inside Code to keep content matched with textarea */}
        <CodeComponent
          title={null}
          extension={extension || getExtension(title)}
          lang={lang}
          cx={cx}
          mark={mark}
          controls={false}
          lineNumbers={lineNumbers}
          lineNumbersWidth={resolvedLineNumbersWidth}
          startingLineNumber={startingLineNumber}
          wrapLongLines={wrapLongLines}
          padding={padding}
          // Do not pass fontSize to Code in Editor.
          // It will control both the textarea and code font size.
        >
          {code}
        </CodeComponent>
        <textarea
          {...textareaProps}
          ref={setTextareaRef}
          value={code}
          wrap={wrapLongLines ? undefined : 'off'}
          onChange={onInput}
          onKeyDown={onKeyDown}
          onCompositionStart={(event) => {
            composingRef.current = true
            textareaProps?.onCompositionStart?.(event)
          }}
          onCompositionEnd={(event) => {
            composingRef.current = false
            textareaProps?.onCompositionEnd?.(event)
          }}
          onScroll={(event) => {
            textareaProps?.onScroll?.(event)
            const codeContent = event.currentTarget.previousElementSibling?.querySelector(
              '[data-sh-code-content]'
            )
            if (codeContent) codeContent.scrollLeft = event.currentTarget.scrollLeft
          }}
        />
      </div>
    </div>
  )
})

export function createEditor(CodeComponent: React.ComponentType<EditorCodeProps>) {
  return forwardRef<HTMLDivElement, EditorProps>(function ConfiguredEditor(props, ref) {
    return <EditorImpl {...props} codeComponent={CodeComponent} ref={ref} />
  })
}

export const Editor: React.ForwardRefExoticComponent<
  EditorProps & React.RefAttributes<HTMLDivElement>
> = EditorImpl
