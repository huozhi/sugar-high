import { languages } from 'sugar-high/lang'
import sizes from '../../../../docs/package-sizes.json'

const gzip = (entry: string) => {
  const size = sizes[entry as keyof typeof sizes]?.gzip
  return size === undefined ? undefined : `${(size / 1024).toFixed(1)} KiB`
}

export default function SizeLabel() {
  const core = gzip('sugar-high/core')
  const full = gzip('sugar-high')
  if (!core || !full) return null
  return (
    <p className="size-label">
      Core <strong>{core}</strong>
      <span aria-hidden="true"> · </span>
      {languages.length} languages in <strong>{full}</strong>
    </p>
  )
}
