/*
  Icon for a file type (PDF, Word, sheet, image, archive, text, other), colored by type.
  Usage:
    <FileIcon file={file} />
    <FileIcon name="salary.xlsx" variant="tile" size="lg" />
    <FileIcon kind="pdf" label="PDF document" />   // announced; otherwise decorative
*/
import { HiDocument, HiDocumentText, HiPhoto, HiTableCells, HiArchiveBox, HiDocumentChartBar } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { kindOf, type FileKind } from '@/lib/files'

export type FileIconProps = {
  file?: { name: string; type?: string }
  name?: string
  kind?: FileKind
  size?: 'sm' | 'md' | 'lg'
  /** plain = icon only, tile = icon on a colored square. */
  variant?: 'plain' | 'tile'
  /** Screen reader text. Without it the icon is decorative. */
  label?: string
  className?: string
}

const kinds: Record<FileKind, { Icon: typeof HiDocument; color: string; tile: string }> = {
  pdf: { Icon: HiDocumentChartBar, color: 'text-red-600', tile: 'bg-red-50' },
  word: { Icon: HiDocumentText, color: 'text-blue-600', tile: 'bg-blue-50' },
  sheet: { Icon: HiTableCells, color: 'text-green-600', tile: 'bg-green-50' },
  image: { Icon: HiPhoto, color: 'text-violet-600', tile: 'bg-violet-50' },
  archive: { Icon: HiArchiveBox, color: 'text-amber-600', tile: 'bg-amber-50' },
  text: { Icon: HiDocumentText, color: 'text-slate-600', tile: 'bg-slate-100' },
  other: { Icon: HiDocument, color: 'text-slate-500', tile: 'bg-slate-100' },
}
const sizes = { sm: { icon: 'size-4', tile: 'size-7' }, md: { icon: 'size-5', tile: 'size-10' }, lg: { icon: 'size-7', tile: 'size-14' } }

export function FileIcon({ file, name, kind: kindProp, size = 'md', variant = 'plain', label, className }: FileIconProps) {
  const kind = kindProp ?? kindOf(file ?? { name: name ?? '' })
  const { Icon, color, tile } = kinds[kind]
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const }

  if (variant === 'tile') {
    return (
      <span {...a11y} className={cn('inline-flex shrink-0 items-center justify-center rounded-md', tile, color, sizes[size].tile, className)}>
        <Icon className={sizes[size].icon} />
      </span>
    )
  }
  return (
    <span {...a11y} className={cn('inline-flex shrink-0', color, className)}>
      <Icon className={sizes[size].icon} />
    </span>
  )
}
