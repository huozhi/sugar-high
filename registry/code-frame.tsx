import type { ComponentProps } from 'react'
import { lang, languages } from 'sugar-high/lang'
import { CopyButton } from '@/components/copy-button'
import { cn } from '@/lib/utils'

/** Find a language by name, alias, or file extension, such as `tsx`. Unknown languages stay plain. */
export function languageConfig(name = '') {
  const id = lang(name.toLowerCase()) ?? 'plaintext'
  return languages.find((language) => language.id === id)?.config
}

export type CodeFrameProps = Omit<ComponentProps<'figure'>, 'title'> & {
  /** A file name or label. */
  title?: string
  /** The text to copy. */
  copy: string
}

export function CodeFrame({ title, copy, className, children, ...props }: CodeFrameProps) {
  return (
    <figure
      {...props}
      className={cn(
        'not-prose group/code bg-muted/60 relative w-full overflow-hidden rounded-xl font-mono text-[13px] [--sh-line-highlight-color:color-mix(in_oklab,var(--sh-property)_9%,transparent)] [--sh-line-number-color:color-mix(in_oklab,var(--muted-foreground)_60%,transparent)]',
        className
      )}
    >
      {title && (
        <figcaption className="text-muted-foreground -mb-1.5 flex h-10 items-center pt-1 pr-12 pl-4 text-xs">
          <span className="truncate">{title}</span>
        </figcaption>
      )}
      {children}
      <CopyButton
        text={copy}
        className={cn(
          'absolute right-2',
          title ? 'top-2' : 'top-1.5 bg-background/80 backdrop-blur-sm transition-opacity focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/code:opacity-100'
        )}
      />
    </figure>
  )
}
