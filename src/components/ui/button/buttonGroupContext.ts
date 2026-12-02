import { createContext } from 'react'
import type { ButtonSize, ButtonVariant } from './buttonStyles'

/** Defaults a ButtonGroup passes to every Button inside it. Props on a Button still win. */
export type ButtonGroupContextValue = {
  size?: ButtonSize
  variant?: ButtonVariant
  disabled?: boolean
}

export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null)
