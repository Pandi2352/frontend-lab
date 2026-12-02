/*
  Small X button that clears something (a field, a filter, a card).
  Usage:
    <ClearButton show={value !== ''} onClear={() => setValue('')} label="Clear search" />
    <ClearButton onClear={reset} text="Clear" />                       // with visible text
    <ClearButton onClear={reset} confirm="Clear all filters?" />       // asks first
*/
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type ClearButtonProps = {
  onClear: () => void
  /** For screen readers (and the tooltip): what gets cleared. Default "Clear". */
  label?: string
  /** Visible text next to the X. Without it the button is icon only. */
  text?: string
  /** Hide the button (e.g. when there is nothing to clear). Default true. */
  show?: boolean
  /** Ask with the browser's confirm box first. */
  confirm?: string
  size?: 'xs' | 'sm' | 'md'
  /** Round grey chip look or plain. Default plain. */
  variant?: 'plain' | 'filled'
  disabled?: boolean
  className?: string
}

const sizeStyles = {
  xs: { iconOnly: 'size-5', withText: 'h-5 gap-0.5 px-1 text-[11px]', icon: 'size-3' },
  sm: { iconOnly: 'size-6', withText: 'h-6 gap-1 px-1.5 text-xs', icon: 'size-3.5' },
  md: { iconOnly: 'size-7', withText: 'h-7 gap-1 px-2 text-[13px]', icon: 'size-4' },
}

export function ClearButton({
  onClear,
  label = 'Clear',
  text,
  show = true,
  confirm,
  size = 'sm',
  variant = 'plain',
  disabled = false,
  className,
}: ClearButtonProps) {
  if (!show) return null
  const sizes = sizeStyles[size]

  return (
    <button
      type="button"
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return
        onClear()
      }}
      // Keep focus in an input while clicking the X inside it.
      onMouseDown={(event) => event.preventDefault()}
      disabled={disabled}
      aria-label={text ? undefined : label}
      title={label}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center font-medium text-slate-500 transition-colors',
        'hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'filled' ? 'rounded-full bg-slate-200 hover:bg-slate-300' : 'rounded hover:bg-slate-100',
        text ? sizes.withText : sizes.iconOnly,
        className,
      )}
    >
      <HiXMark aria-hidden="true" className={sizes.icon} />
      {text && <span>{text}</span>}
    </button>
  )
}
