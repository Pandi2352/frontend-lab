/*
  The small text under a field: error, warning, success, info or a hint.
  Usage:
    <FormMessage id={`${id}-error`} tone="error">Upload your resume</FormMessage>
    <FormMessage tone="success">All files uploaded</FormMessage>
    <FormMessage>PDF, DOC or DOCX up to 5 MB</FormMessage>
  - Connect it to the field with aria-describedby={id}.
  - Errors have no icon and normal weight (project style); `live` announces changes.
  - A list of messages shows as bullets.
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type FormMessageProps = {
  id?: string
  tone?: 'hint' | 'error' | 'warning' | 'success' | 'info'
  /** Text, or several messages shown as a list. */
  children?: ReactNode | string[]
  /** Announce changes to screen readers (polite; errors assertive). */
  live?: boolean
  className?: string
}

const tones = { hint: 'text-slate-500', error: 'text-red-600', warning: 'text-amber-700', success: 'text-green-700', info: 'text-blue-700' }

export function FormMessage({ id, tone = 'hint', children, live = false, className }: FormMessageProps) {
  const empty = children == null || children === false || children === '' || (Array.isArray(children) && children.length === 0)
  const role = live ? (tone === 'error' ? 'alert' : 'status') : undefined

  // The live region stays in the DOM (empty) so the first message is announced.
  if (empty) return live ? <div id={id} role={role} className="sr-only" /> : null

  return (
    <div id={id} role={role} className={cn('text-[13px] leading-5', tones[tone], className)}>
      {Array.isArray(children) && children.every((c) => typeof c === 'string') ? (
        children.length === 1 ? (
          <p>{children[0]}</p>
        ) : (
          <ul className="list-disc pl-4">
            {children.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )
      ) : (
        <p>{children}</p>
      )}
    </div>
  )
}
