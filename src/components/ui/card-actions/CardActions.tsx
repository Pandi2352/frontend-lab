/*
  Row of buttons at the bottom of a card or form section.
  Usage:
    <CardActions><Button variant="outline">Cancel</Button><Button>Save</Button></CardActions>
    <CardActions align="between" divider>…</CardActions>
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type CardActionsProps = {
  children: ReactNode
  /** Where the buttons go. Default "end" (right). */
  align?: 'start' | 'end' | 'between' | 'center'
  /** Line above the row. */
  divider?: boolean
  /** Stack full-width buttons on phones. Default true. */
  stackOnMobile?: boolean
  className?: string
}

const aligns = { start: 'sm:justify-start', end: 'sm:justify-end', between: 'sm:justify-between', center: 'sm:justify-center' }

export function CardActions({ children, align = 'end', divider = false, stackOnMobile = true, className }: CardActionsProps) {
  return (
    <div
      className={cn(
        'flex gap-2',
        stackOnMobile ? 'flex-col-reverse sm:flex-row [&>*]:w-full sm:[&>*]:w-auto' : 'flex-row flex-wrap',
        aligns[align],
        divider && 'mt-3 border-t border-slate-200 pt-3',
        className,
      )}
    >
      {children}
    </div>
  )
}
