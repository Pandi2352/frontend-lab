/*
  "Working on it" state while files are being prepared or sent.
  Usage:
    <UploadLoading stage="compressing" />                 // "Compressing image…"
    <UploadLoading stage="uploading" count={3} />          // "Uploading 3 files…"
    <UploadLoading text="Checking with the server…" variant="block" />
  - role="status" so screen readers hear the stage once.
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type UploadStage = 'reading' | 'checking' | 'compressing' | 'uploading' | 'scanning' | 'finishing'

export type UploadLoadingProps = {
  stage?: UploadStage
  /** Number of files. */
  count?: number
  /** Custom text. */
  text?: ReactNode
  variant?: 'inline' | 'block'
  size?: 'sm' | 'md'
  className?: string
}

const stageText = (stage: UploadStage, count?: number) => {
  const files = count != null && count !== 1 ? `${count} files` : 'file'
  return {
    reading: `Reading ${files}…`,
    checking: `Checking ${files}…`,
    compressing: count != null && count !== 1 ? `Compressing ${count} images…` : 'Compressing image…',
    uploading: `Uploading ${files}…`,
    scanning: 'Scanning for viruses…',
    finishing: 'Finishing…',
  }[stage]
}

export function UploadLoading({ stage = 'uploading', count, text, variant = 'inline', size = 'sm', className }: UploadLoadingProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-center gap-2 text-slate-600',
        size === 'sm' ? 'text-[13px]' : 'text-sm',
        variant === 'block' && 'justify-center rounded-lg border border-dashed border-slate-300 px-4 py-6',
        className,
      )}
    >
      <span aria-hidden="true" className={cn('shrink-0 rounded-full border-2 border-blue-600 border-t-transparent motion-safe:animate-spin', size === 'sm' ? 'size-4' : 'size-5')} />
      {text ?? stageText(stage, count)}
    </div>
  )
}
