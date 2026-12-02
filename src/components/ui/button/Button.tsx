/*
  Usage:
    <Button variant="primary" size="md" leftIcon={<HiPlus />} onClick={handleClick}>Create Property</Button>
    <Button onClick={async () => { await save() }} loadingText="Saving...">Save</Button>
    <Button type="submit" loading={isSubmitting}>Sign up</Button>
    <Button icon={<HiTrash />} aria-label="Delete" tooltip="Delete item" />
    <Button as={Link} to="/components">All components</Button>
    <Button leftIcon={<HiHeart className="size-6" />}>Custom icon size</Button>
    <Button className="h-8 px-3 md:h-12 md:px-6">Responsive size</Button>
*/
import {
  useContext,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ElementType,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { touchTarget } from '@/lib/styles'
import { Spinner } from '@/components/ui/spinner'
import { ButtonGroupContext } from './buttonGroupContext'
import {
  sizeStyles,
  variantStyles,
  type ButtonLoadingPosition,
  type ButtonSize,
  type ButtonVariant,
} from './buttonStyles'

type ButtonOwnProps<E extends ElementType> = {
  /** Render as another element or component, e.g. `as={Link}` or `as="a"`. Default: `button`. */
  as?: E
  variant?: ButtonVariant
  /** For responsive sizes add breakpoint classes: className="md:h-12 md:px-6". */
  size?: ButtonSize
  /** Stretch to the width of the parent. */
  fullWidth?: boolean
  /** Fully rounded corners. */
  pill?: boolean
  /** Icon before the text. */
  leftIcon?: ReactNode
  /** Icon after the text. */
  rightIcon?: ReactNode
  /** Icon-only (square) button. Always pass an `aria-label` with it. Custom icon size: give the icon a size-* class. */
  icon?: ReactNode
  /** Shows a spinner, blocks clicks, sets aria-busy. Stays focusable. */
  loading?: boolean
  /** Text shown while loading, e.g. "Saving...". */
  loadingText?: ReactNode
  /** center: spinner covers the content (width stays). start/end: spinner replaces the left/right icon. */
  loadingPosition?: ButtonLoadingPosition
  /** Announced to screen readers when loading starts. */
  loadingLabel?: string
  /** Toggle state. Sets aria-pressed. Leave undefined for a normal button. */
  selected?: boolean
  /** Small hint shown on hover and keyboard focus. */
  tooltip?: string
  disabled?: boolean
  /** Return a Promise and the button shows loading until it settles (success or error). */
  onClick?: (event: MouseEvent<HTMLElement>) => void | Promise<unknown>
  className?: string
  children?: ReactNode
}

export type ButtonProps<E extends ElementType = 'button'> = ButtonOwnProps<E> &
  Omit<ComponentPropsWithRef<E>, keyof ButtonOwnProps<E>>

export function Button<E extends ElementType = 'button'>({
  as,
  variant: variantProp,
  size: sizeProp,
  fullWidth = false,
  pill = false,
  leftIcon,
  rightIcon,
  icon,
  loading = false,
  loadingText,
  loadingPosition = 'center',
  loadingLabel = 'Loading',
  selected,
  tooltip,
  disabled: disabledProp,
  onClick,
  className,
  children,
  ...rest
}: ButtonProps<E>) {
  const group = useContext(ButtonGroupContext)
  const variant = variantProp ?? group?.variant ?? 'primary'
  const size = sizeProp ?? group?.size ?? 'md'
  const disabled = disabledProp ?? group?.disabled ?? false

  // Loading state for async onClick handlers.
  const [pending, setPending] = useState(false)
  // A ref blocks a second click that arrives before React re-renders (fast double click).
  const pendingRef = useRef(false)
  const tooltipId = useId()

  const { type, tabIndex, target, rel, ...props } = rest as unknown as {
    type?: string
    tabIndex?: number
    target?: string
    rel?: string
  } & Record<string, unknown>

  const Component: ElementType = as ?? 'button'
  const isNativeButton = Component === 'button'
  const isIconOnly = icon != null
  const isLink = variant === 'link'
  const isLoading = loading || pending
  const isInteractive = !disabled && !isLoading
  const styles = variantStyles[variant]
  const sizes = sizeStyles[size]

  // loadingText must stay visible, so it can't be covered by the center spinner.
  const position = loadingText != null && loadingPosition === 'center' ? 'start' : loadingPosition
  const showOverlay = isLoading && (isIconOnly || position === 'center')

  if (import.meta.env.DEV && isIconOnly && !props['aria-label'] && !props['aria-labelledby']) {
    console.warn('Button: icon-only buttons need an "aria-label" so screen readers can name them.')
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    // Disabled links and loading buttons still receive clicks, so block them here.
    // preventDefault also stops form submits and link navigation.
    if (!isInteractive || pendingRef.current) {
      event.preventDefault()
      return
    }

    const result = onClick?.(event)

    if (result instanceof Promise) {
      pendingRef.current = true
      setPending(true)
      // finally: the button is never stuck in loading, even when the request fails.
      // The error itself is not swallowed; handle it inside your onClick.
      result.finally(() => {
        pendingRef.current = false
        setPending(false)
      })
    }
  }

  const iconSlot = (content: ReactNode) => (
    <span aria-hidden="true" className="inline-flex shrink-0">
      {content}
    </span>
  )
  const spinner = iconSlot(<Spinner className={sizes.spinner} />)

  const label = isLoading && loadingText != null ? loadingText : children
  const left = isLoading && !showOverlay && position === 'start' ? spinner : leftIcon != null && iconSlot(leftIcon)
  const right = isLoading && !showOverlay && position === 'end' ? spinner : rightIcon != null && iconSlot(rightIcon)

  const describedBy = cn(props['aria-describedby'] as string | undefined, tooltip && tooltipId) || undefined

  const button = (
    <Component
      {...props}
      // Default "button" so it never submits a form by accident.
      type={isNativeButton ? (type ?? 'button') : type}
      // Native disabled only for real buttons. Loading uses aria-disabled so focus is kept.
      disabled={isNativeButton && disabled ? true : undefined}
      aria-disabled={!isInteractive && !(isNativeButton && disabled) ? true : undefined}
      aria-busy={isLoading || undefined}
      aria-pressed={isNativeButton && selected !== undefined ? selected : undefined}
      aria-describedby={describedBy}
      // Disabled links must not be reachable with Tab.
      tabIndex={!isNativeButton && disabled ? -1 : tabIndex}
      target={target}
      // Safe default for links that open a new tab.
      rel={target === '_blank' && rel == null ? 'noopener noreferrer' : rel}
      data-variant={variant}
      data-size={size}
      data-loading={isLoading || undefined}
      data-selected={selected || undefined}
      onClick={handleClick}
      className={cn(
        // Tailwind v4 resets button cursors to "default", so set pointer here.
        // disabled / loading below replace it with not-allowed / wait.
        'relative inline-flex cursor-pointer items-center justify-center leading-tight font-medium whitespace-nowrap select-none',
        'transition-[color,background-color,border-color,box-shadow,scale] duration-150 motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400',
        touchTarget,
        sizes.text,
        sizes.gap,
        sizes.icon,
        isLink ? 'h-auto p-0' : cn(isIconOnly ? sizes.iconOnly : sizes.box, pill ? 'rounded-full' : sizes.radius),
        styles.base,
        selected && styles.selected,
        isInteractive && !selected && styles.hover,
        isInteractive && !isLink && 'motion-safe:active:scale-[0.97]',
        disabled && 'cursor-not-allowed opacity-50',
        isLoading && 'cursor-wait',
        fullWidth && 'w-full',
        className,
      )}
    >
      <span className={cn('inline-flex items-center justify-center gap-[inherit]', showOverlay && 'opacity-0')}>
        {isIconOnly ? iconSlot(icon) : (
          <>
            {left}
            {label}
            {right}
          </>
        )}
      </span>

      {showOverlay && <span className="absolute inset-0 flex items-center justify-center">{spinner}</span>}

      {/* Live region: screen readers announce loading when it starts. */}
      <span className="sr-only" aria-live="polite">
        {isLoading ? loadingLabel : ''}
      </span>
    </Component>
  )

  if (!tooltip) return button

  // Tooltip sits next to the button (not inside) so it doesn't become part of the button's name.
  // The wrapper also lets the tooltip show on disabled buttons.
  return (
    <span className={cn('group/tooltip relative inline-flex', fullWidth && 'flex w-full')}>
      {button}
      <span
        role="tooltip"
        id={tooltipId}
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 rounded-md bg-slate-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow transition-opacity group-hover/tooltip:visible group-hover/tooltip:opacity-100 group-has-focus-visible/tooltip:visible group-has-focus-visible/tooltip:opacity-100"
      >
        {tooltip}
      </span>
    </span>
  )
}
