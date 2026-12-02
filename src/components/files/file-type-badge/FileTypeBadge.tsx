/*
  Small badge with the file type: "PDF", "DOCX", "JPG".
  Usage:
    <FileTypeBadge file={file} />
    <FileTypeBadge name="photo.jpeg" size="sm" variant="solid" />
  - Uses the extension; falls back to the MIME type ("image/png" -> PNG), then "FILE".
  - Colored by kind (PDF red, Word blue, sheet green, image violet).
*/
import { cn } from '@/lib/cn'
import { extensionOf, kindOf, type FileKind } from '@/lib/files'

export type FileTypeBadgeProps = {
  file?: { name: string; type?: string }
  name?: string
  /** Override the text. */
  label?: string
  size?: 'sm' | 'md'
  variant?: 'soft' | 'solid' | 'outline'
  className?: string
}

const colors: Record<FileKind, { soft: string; solid: string; outline: string }> = {
  pdf: { soft: 'bg-red-50 text-red-700', solid: 'bg-red-600 text-white', outline: 'border border-red-300 text-red-700' },
  word: { soft: 'bg-blue-50 text-blue-700', solid: 'bg-blue-600 text-white', outline: 'border border-blue-300 text-blue-700' },
  sheet: { soft: 'bg-green-50 text-green-800', solid: 'bg-green-700 text-white', outline: 'border border-green-300 text-green-800' },
  image: { soft: 'bg-violet-50 text-violet-700', solid: 'bg-violet-600 text-white', outline: 'border border-violet-300 text-violet-700' },
  archive: { soft: 'bg-amber-50 text-amber-800', solid: 'bg-amber-500 text-amber-950', outline: 'border border-amber-300 text-amber-800' },
  text: { soft: 'bg-slate-100 text-slate-700', solid: 'bg-slate-700 text-white', outline: 'border border-slate-300 text-slate-700' },
  other: { soft: 'bg-slate-100 text-slate-700', solid: 'bg-slate-700 text-white', outline: 'border border-slate-300 text-slate-700' },
}

export function FileTypeBadge({ file, name, label, size = 'md', variant = 'soft', className }: FileTypeBadgeProps) {
  const source = file ?? { name: name ?? '' }
  const text = label ?? (extensionOf(source.name) || source.type?.split('/')[1] || 'file').slice(0, 5).toUpperCase()
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded font-semibold tracking-wide',
        size === 'sm' ? 'h-4.5 px-1 text-[10px]' : 'h-5 px-1.5 text-[11px]',
        colors[kindOf(source)][variant],
        className,
      )}
    >
      <span className="sr-only">File type: </span>
      {text}
    </span>
  )
}
