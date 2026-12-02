/*
  "Are you sure?" dialog you open yourself (controlled). Async confirm with loading, error kept open.
  Usage:
    <ConfirmationDialog open={open} title="Remove certification?" message="This can't be undone."
      confirmText="Remove" tone="danger" onConfirm={remove} onCancel={() => setOpen(false)} />
*/
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { HiExclamationTriangle, HiQuestionMarkCircle } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export type ConfirmationDialogProps = {
  open: boolean
  title: ReactNode
  message?: ReactNode
  confirmText?: string
  cancelText?: string
  /** Red confirm button and warning icon. Default "danger". */
  tone?: 'danger' | 'primary'
  /** Return a Promise to show loading; it closes when it resolves, stays open with the error when it fails. */
  onConfirm: () => void | Promise<unknown>
  onCancel: () => void
}

export function ConfirmationDialog({ open, title, message, confirmText = 'Confirm', cancelText = 'Cancel', tone = 'danger', onConfirm, onCancel }: ConfirmationDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const messageId = useId()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const confirm = async () => {
    setFailure(null)
    try {
      setBusy(true)
      await onConfirm()
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={message != null ? messageId : undefined}
      onCancel={(event) => {
        event.preventDefault() // Escape: let the parent close it
        if (!busy) onCancel()
      }}
      onClick={(event) => event.target === event.currentTarget && !busy && onCancel()}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-300 bg-white p-0 text-slate-900 backdrop:bg-slate-900/40"
    >
      <div className="flex gap-3 p-5">
        <span
          aria-hidden="true"
          className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', tone === 'danger' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600')}
        >
          {tone === 'danger' ? <HiExclamationTriangle className="size-5" /> : <HiQuestionMarkCircle className="size-5" />}
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          {message != null && (
            <div id={messageId} className="mt-1 text-sm text-slate-600">
              {message}
            </div>
          )}
          {failure && (
            <p role="alert" className="mt-2 text-[13px] text-red-600">
              {failure}
            </p>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          disabled={busy}
          className="h-9 cursor-pointer rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          aria-busy={busy || undefined}
          className={cn(
            'inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait',
            tone === 'danger' ? 'bg-red-600 hover:bg-red-700 focus-visible:outline-red-600' : 'bg-blue-600 hover:bg-blue-700 focus-visible:outline-blue-600',
          )}
        >
          {busy && <Spinner className="size-4" />}
          {confirmText}
        </button>
      </div>
    </dialog>
  )
}
