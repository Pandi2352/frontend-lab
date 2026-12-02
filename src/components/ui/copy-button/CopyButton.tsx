/*
  Copies text to the clipboard and shows "Copied" for a moment.
  Usage:
    <CopyButton value="ana@gmail.com" />                         // icon only
    <CopyButton value={inviteLink} label="Copy link" />          // icon + text
    <CopyButton value={code} onCopy={() => toast('Copied')} />
*/
import { useEffect, useRef, useState } from 'react'
import { HiCheck, HiClipboard, HiExclamationTriangle } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type CopyButtonProps = {
  /** Text to copy. */
  value: string
  /** Visible text. Without it the button is icon only. */
  label?: string
  /** Text after copying. Default "Copied". */
  copiedLabel?: string
  /** What is copied, for screen readers: "Copy email". Default "Copy". */
  ariaLabel?: string
  size?: 'sm' | 'md'
  variant?: 'ghost' | 'outline'
  /** How long "Copied" stays, in ms. Default 2000. */
  resetAfter?: number
  disabled?: boolean
  onCopy?: (value: string) => void
  className?: string
}

/** Clipboard API, with the old textarea + execCommand way for http pages and old browsers. */
async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const ok = document.execCommand('copy')
  textarea.remove()
  if (!ok) throw new Error('Copy failed')
}

const sizeStyles = {
  sm: { box: 'h-7 gap-1 px-1.5 text-xs', iconOnly: 'size-7', icon: 'size-3.5' },
  md: { box: 'h-8 gap-1.5 px-2 text-[13px]', iconOnly: 'size-8', icon: 'size-4' },
}

export function CopyButton({
  value,
  label,
  copiedLabel = 'Copied',
  ariaLabel = 'Copy',
  size = 'md',
  variant = 'ghost',
  resetAfter = 2000,
  disabled = false,
  onCopy,
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await copyText(value)
      setStatus('copied')
      onCopy?.(value)
    } catch {
      setStatus('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), resetAfter)
  }

  const sizes = sizeStyles[size]
  const icon =
    status === 'copied' ? (
      <HiCheck aria-hidden="true" className={cn('text-green-600', sizes.icon)} />
    ) : status === 'failed' ? (
      <HiExclamationTriangle aria-hidden="true" className={cn('text-amber-600', sizes.icon)} />
    ) : (
      <HiClipboard aria-hidden="true" className={sizes.icon} />
    )
  const text = status === 'copied' ? copiedLabel : status === 'failed' ? 'Copy failed' : label

  return (
    <>
      <button
        type="button"
        onClick={copy}
        disabled={disabled || !value}
        aria-label={label ? undefined : status === 'copied' ? copiedLabel : ariaLabel}
        title={label ? undefined : ariaLabel}
        className={cn(
          'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md font-medium text-slate-600 transition-colors',
          'hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600',
          'disabled:cursor-not-allowed disabled:opacity-50',
          variant === 'outline' ? 'border border-slate-300 bg-white hover:bg-slate-50' : 'hover:bg-slate-100',
          label ? sizes.box : sizes.iconOnly,
          className,
        )}
      >
        {icon}
        {label && <span>{text}</span>}
      </button>
      {/* Tells screen readers it worked */}
      <span aria-live="polite" className="sr-only">
        {status === 'copied' ? `${copiedLabel} to clipboard` : status === 'failed' ? 'Copy failed' : ''}
      </span>
    </>
  )
}
