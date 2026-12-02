export const buttonVariants = [
  'primary',
  'secondary',
  'tertiary',
  'outline',
  'ghost',
  'link',
  'danger',
  'success',
  'warning',
] as const
export const buttonSizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const

export type ButtonVariant = (typeof buttonVariants)[number]
export type ButtonSize = (typeof buttonSizes)[number]
export type ButtonLoadingPosition = 'center' | 'start' | 'end'

type VariantStyle = {
  /** Always applied. */
  base: string
  /** Only when the button can be clicked (not disabled, loading or selected). */
  hover: string
  /** When selected={true} (toggle buttons). */
  selected: string
}

// Light + dark (dark: classes) colors per variant. Full class strings so Tailwind finds them.
export const variantStyles: Record<ButtonVariant, VariantStyle> = {
  primary: {
    base: 'bg-blue-600 text-white shadow-sm',
    hover: 'hover:bg-blue-700 active:bg-blue-800 dark:hover:bg-blue-500',
    selected: 'bg-blue-800',
  },
  secondary: {
    base: 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100',
    hover: 'hover:bg-slate-200 active:bg-slate-300 dark:hover:bg-slate-700 dark:active:bg-slate-600',
    selected: 'bg-slate-300 dark:bg-slate-600',
  },
  tertiary: {
    base: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200',
    hover: 'hover:bg-blue-100 active:bg-blue-200 dark:hover:bg-blue-900 dark:active:bg-blue-800',
    selected: 'bg-blue-200 dark:bg-blue-800',
  },
  outline: {
    base: 'border border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100',
    hover: 'hover:bg-slate-100 active:bg-slate-200 dark:hover:bg-slate-800 dark:active:bg-slate-700',
    selected: 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950 dark:text-blue-200',
  },
  ghost: {
    base: 'text-slate-900 dark:text-slate-100',
    hover: 'hover:bg-slate-100 active:bg-slate-200 dark:hover:bg-slate-800 dark:active:bg-slate-700',
    selected: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200',
  },
  link: {
    base: 'text-blue-700 underline-offset-4 dark:text-blue-400',
    hover: 'hover:text-blue-800 hover:underline dark:hover:text-blue-300',
    selected: 'underline',
  },
  danger: {
    base: 'bg-red-600 text-white shadow-sm',
    hover: 'hover:bg-red-700 active:bg-red-800 dark:hover:bg-red-500',
    selected: 'bg-red-800',
  },
  success: {
    base: 'bg-green-700 text-white shadow-sm',
    hover: 'hover:bg-green-800 active:bg-green-900 dark:hover:bg-green-600',
    selected: 'bg-green-900',
  },
  warning: {
    base: 'bg-amber-500 text-amber-950 shadow-sm',
    hover: 'hover:bg-amber-400 active:bg-amber-600',
    selected: 'bg-amber-600',
  },
}

type SizeStyle = {
  /** Height + padding for text buttons. */
  box: string
  /** Square for icon-only buttons. */
  iconOnly: string
  text: string
  gap: string
  radius: string
  /** Icon size. Skipped when the icon has its own size-* class, e.g. <HiPlus className="size-6" />. */
  icon: string
  spinner: string
}

export const sizeStyles: Record<ButtonSize, SizeStyle> = {
  xs: {
    box: 'h-7 px-2.5',
    iconOnly: 'size-7',
    text: 'text-xs',
    gap: 'gap-1',
    radius: 'rounded',
    icon: "[&_svg:not([class*='size-'])]:size-3.5",
    spinner: 'size-3.5',
  },
  sm: {
    box: 'h-8 px-3',
    iconOnly: 'size-8',
    text: 'text-sm',
    gap: 'gap-1.5',
    radius: 'rounded-md',
    icon: "[&_svg:not([class*='size-'])]:size-4",
    spinner: 'size-4',
  },
  md: {
    box: 'h-10 px-4',
    iconOnly: 'size-10',
    text: 'text-sm',
    gap: 'gap-2',
    radius: 'rounded-md',
    icon: "[&_svg:not([class*='size-'])]:size-[18px]",
    spinner: 'size-[18px]',
  },
  lg: {
    box: 'h-11 px-5',
    iconOnly: 'size-11',
    text: 'text-base',
    gap: 'gap-2',
    radius: 'rounded-lg',
    icon: "[&_svg:not([class*='size-'])]:size-5",
    spinner: 'size-5',
  },
  xl: {
    box: 'h-12 px-6',
    iconOnly: 'size-12',
    text: 'text-base',
    gap: 'gap-2.5',
    radius: 'rounded-lg',
    icon: "[&_svg:not([class*='size-'])]:size-5",
    spinner: 'size-5',
  },
}
