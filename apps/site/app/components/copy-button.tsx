'use client'

import { useEffect, useState, type ComponentProps } from 'react'
import './copy-button.css'

export function CopyButton({ codeSnippet, ...props }: ComponentProps<'button'> & { codeSnippet: string }) {
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 1800)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <button
      type="button"
      {...props}
      aria-label={status || props['aria-label'] || 'Copy code'}
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(codeSnippet)
          setStatus('Copied')
        } catch {
          setStatus('Copy failed')
        }
      }}
      className="copy-button"
    >
      {status ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d={status === 'Copied' ? 'M4 12l5 5L20 6' : 'M6 6l12 12M6 18L18 6'} />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
      )}
    </button>
  )
}
