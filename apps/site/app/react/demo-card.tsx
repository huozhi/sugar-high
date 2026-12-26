import type { ReactNode } from 'react'

/** The one frame for every example: filename, code, optional usage, then optional settings. */
export function DemoCard({ title, className = '', settings, children }: {
  title: string
  className?: string
  settings?: ReactNode
  children: ReactNode
}) {
  return (
    <div className={`product-card ${className}`}>
      <div className="product-card__bar">
        <span className="product-card__title">{title}</span>
      </div>
      {children}
      {settings && <div className="react-demo__status">{settings}</div>}
    </div>
  )
}

export function Setting({ label, checked, onChange }: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label>
      <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
      {label}
    </label>
  )
}
