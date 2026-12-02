/*
  A file name that stays readable when long: the middle is cut and the extension kept.
  Usage:
    <FileNameDisplay name="Priya-Final-Resume-Updated-December-2026.pdf" />    // "Priya-Final-Resume-Upd….pdf"
    <FileNameDisplay name={file.name} maxLength={24} href={url} />           // link (opens in a new tab)
    <FileNameDisplay name={file.name} hideExtension tone="error" />
  - The full name is in `title` (hover) and for screen readers.
*/
import { cn } from '@/lib/cn'
import { extensionOf, middleTruncate } from '@/lib/files'

export type FileNameDisplayProps = {
  name: string
  /** Characters before the middle is cut. Default 40. */
  maxLength?: number
  hideExtension?: boolean
  /** Make the name a link (stored file, preview URL). */
  href?: string
  tone?: 'default' | 'muted' | 'error'
  weight?: 'normal' | 'medium'
  size?: 'sm' | 'md'
  className?: string
}

const tones = { default: 'text-slate-800', muted: 'text-slate-500', error: 'text-red-700 line-through decoration-red-300' }

export function FileNameDisplay({ name, maxLength = 40, hideExtension = false, href, tone = 'default', weight = 'medium', size = 'md', className }: FileNameDisplayProps) {
  const ext = extensionOf(name)
  const base = hideExtension && ext ? name.slice(0, -(ext.length + 1)) : name
  const shown = hideExtension ? (base.length > maxLength ? `${base.slice(0, maxLength - 1)}…` : base) : middleTruncate(name, maxLength)
  const cut = shown !== base
  const style = cn('min-w-0 truncate', size === 'sm' ? 'text-[13px]' : 'text-sm', weight === 'medium' && 'font-medium', tones[tone], className)

  const content = (
    <>
      <span aria-hidden={cut || undefined}>{shown}</span>
      {cut && <span className="sr-only">{name}</span>}
    </>
  )

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" title={name} className={cn(style, 'block text-blue-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600')}>
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }
  return (
    <span title={name} className={cn(style, 'block')}>
      {content}
    </span>
  )
}
