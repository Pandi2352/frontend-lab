import { useMemo, type ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'
import { ButtonGroupContext } from './buttonGroupContext'
import type { ButtonSize, ButtonVariant } from './buttonStyles'

export type ButtonGroupProps = ComponentPropsWithRef<'div'> & {
  /** Join the buttons into one bar (no gaps, shared borders). */
  attached?: boolean
  orientation?: 'horizontal' | 'vertical'
  /** Default size for every Button inside. */
  size?: ButtonSize
  /** Default variant for every Button inside. */
  variant?: ButtonVariant
  /** Disable every Button inside. */
  disabled?: boolean
  /** Stretch to full width; buttons share the space equally. */
  fullWidth?: boolean
}

const attachedStyles = {
  horizontal:
    '[&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none',
  vertical:
    '[&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none',
}

/** Groups related buttons. Use aria-label to name the group for screen readers. */
export function ButtonGroup({
  attached = false,
  orientation = 'horizontal',
  size,
  variant,
  disabled,
  fullWidth = false,
  className,
  children,
  ...props
}: ButtonGroupProps) {
  const context = useMemo(() => ({ size, variant, disabled }), [size, variant, disabled])

  return (
    <ButtonGroupContext value={context}>
      <div
        role="group"
        aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
        {...props}
        className={cn(
          'inline-flex',
          orientation === 'vertical' ? 'flex-col items-stretch' : 'flex-row flex-wrap items-center',
          attached ? cn(attachedStyles[orientation], 'flex-nowrap [&>*:focus-visible]:z-10') : 'gap-2',
          fullWidth && 'flex w-full [&>*]:flex-1',
          className,
        )}
      >
        {children}
      </div>
    </ButtonGroupContext>
  )
}
