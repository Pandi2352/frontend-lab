/*
  Remove a file, optionally after a confirmation dialog.
  Usage:
    <FileRemoveButton fileName={file.name} onRemove={remove} />
    <FileRemoveButton fileName={item.name} onRemove={remove} confirm confirmMessage="It is already uploaded." />
    <FileRemoveButton fileName={file.name} onRemove={remove} variant="text" />
*/
import { useState, type ReactNode } from 'react'
import { HiTrash, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'

export type FileRemoveButtonProps = {
  onRemove: () => void | Promise<unknown>
  fileName: string
  /** Ask in a dialog first (use for uploaded or important files). */
  confirm?: boolean
  confirmMessage?: ReactNode
  /** icon = trash, x = small X (in chips), text = "Remove". */
  variant?: 'icon' | 'x' | 'text'
  size?: 'sm' | 'md'
  disabled?: boolean
  className?: string
}

export function FileRemoveButton({ onRemove, fileName, confirm = false, confirmMessage, variant = 'icon', size = 'sm', disabled = false, className }: FileRemoveButtonProps) {
  const [asking, setAsking] = useState(false)
  const label = `Remove ${fileName}`

  return (
    <>
      <button
        type="button"
        onClick={() => (confirm ? setAsking(true) : void onRemove())}
        disabled={disabled}
        aria-label={variant === 'text' ? undefined : label}
        title={variant === 'text' ? undefined : label}
        className={cn(
          'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
          variant === 'x' ? 'size-6' : size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-sm',
          variant === 'icon' && (size === 'sm' ? 'w-8' : 'w-9'),
          variant === 'text' && 'px-2.5 text-red-700',
          className,
        )}
      >
        {variant === 'x' ? <HiXMark aria-hidden="true" className="size-3.5" /> : <HiTrash aria-hidden="true" className="size-4" />}
        {variant === 'text' && 'Remove'}
      </button>
      {confirm && (
        <ConfirmationDialog
          open={asking}
          title={`Remove ${fileName}?`}
          message={confirmMessage ?? 'You can upload it again later.'}
          confirmText="Remove"
          onConfirm={async () => {
            await onRemove()
            setAsking(false)
          }}
          onCancel={() => setAsking(false)}
        />
      )}
    </>
  )
}
