import { twMerge } from 'tailwind-merge'

type ClassValue = string | false | null | undefined

/**
 * Joins class names, skips falsy values and resolves Tailwind conflicts
 * (the last class wins): cn('h-10 px-4', 'h-14') -> 'px-4 h-14'.
 */
export function cn(...classes: ClassValue[]) {
  return twMerge(classes.filter(Boolean).join(' '))
}
