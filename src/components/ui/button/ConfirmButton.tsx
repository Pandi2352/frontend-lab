import { useId, useRef, type ReactNode } from 'react'
import { Button, type ButtonProps } from './Button'
import type { ButtonVariant } from './buttonStyles'

export type ConfirmButtonProps = Omit<ButtonProps<'button'>, 'onClick' | 'as'> & {
  /** Runs after the user confirms. Return a Promise to show loading on the confirm button. */
  onConfirm: () => void | Promise<unknown>
  confirmTitle?: string
  confirmMessage?: ReactNode
  confirmText?: string
  cancelText?: string
  confirmVariant?: ButtonVariant
}

/**
 * Button that asks "Are you sure?" before running a destructive action.
 * Uses the native <dialog>: focus is trapped, Escape closes it, focus returns to the button.
 */
export function ConfirmButton({
  onConfirm,
  confirmTitle = 'Are you sure?',
  confirmMessage = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'danger',
  ...buttonProps
}: ConfirmButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const messageId = useId()

  const close = () => dialogRef.current?.close()

  const confirm = async () => {
    await onConfirm()
    // Only closes on success. On error the dialog stays open so the user can retry or cancel.
    close()
  }

  return (
    <>
      <Button {...buttonProps} aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()} />

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={messageId}
        // Click on the dark backdrop closes it.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto w-full max-w-sm rounded-xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        <div className="p-6">
          <h2 id={titleId} className="text-lg font-semibold">
            {confirmTitle}
          </h2>
          <div id={messageId} className="mt-2 text-sm text-slate-600">
            {confirmMessage}
          </div>
          <div className="mt-6 flex justify-end gap-2">
            {/* Focus starts on Cancel, the safe choice. */}
            <Button variant="outline" autoFocus onClick={close}>
              {cancelText}
            </Button>
            <Button variant={confirmVariant} onClick={confirm}>
              {confirmText}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  )
}
