/*
  Visual skill level: 4 bars (Beginner → Expert) with a description. For technical skills only.
  Usage:
    <SkillLevelSelector value={level} onChange={setLevel} />
    <SkillLevelSelector value="advanced" readOnly size="sm" />   // display only
*/
import { useId, useRef, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'
import { skillLevels, type SkillLevel } from './skillLevels'

export type SkillLevelSelectorProps = {
  label?: ReactNode
  required?: boolean
  error?: ReactNode
  value?: string | null
  onChange?: (level: SkillLevel) => void
  onBlur?: () => void
  readOnly?: boolean
  disabled?: boolean
  size?: 'sm' | 'md'
  /** Description of the picked level under the bars. Default true. */
  showDescription?: boolean
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const fills = ['bg-sky-400', 'bg-blue-500', 'bg-blue-600', 'bg-indigo-700']

export function SkillLevelSelector({ label = 'Proficiency', required = false, error, value, onChange, onBlur, readOnly = false, disabled = false, size = 'md', showDescription = true, ref, className }: SkillLevelSelectorProps) {
  const id = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const index = skillLevels.findIndex((level) => level.value === value)
  const picked = index >= 0 ? skillLevels[index] : null
  const interactive = !readOnly && !disabled

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const delta = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key]
    if (!delta || !interactive) return
    event.preventDefault()
    const next = Math.min(skillLevels.length - 1, Math.max(0, i + delta))
    onChange?.(skillLevels[next].value)
    buttons.current[next]?.focus()
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label != null && (
        <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
        </span>
      )}
      <div
        role="radiogroup"
        aria-labelledby={label != null ? `${id}-label` : undefined}
        aria-invalid={error ? true : undefined}
        aria-readonly={readOnly || undefined}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
        }}
        className="flex items-center gap-1"
      >
        {skillLevels.map((level, i) => (
          <button
            key={level.value}
            ref={(node) => {
              buttons.current[i] = node
              if (i === Math.max(0, index)) {
                if (typeof ref === 'function') ref(node)
                else if (ref) ref.current = node
              }
            }}
            type="button"
            role="radio"
            aria-checked={i === index}
            aria-label={`${level.label}: ${level.description}`}
            title={level.label}
            tabIndex={i === Math.max(0, index) ? 0 : -1}
            disabled={disabled}
            onClick={() => interactive && onChange?.(level.value)}
            onKeyDown={(event) => handleKeyDown(event, i)}
            className={cn(
              'flex-1 rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
              size === 'sm' ? 'h-1.5 min-w-4' : 'h-2.5 min-w-8',
              i <= index ? fills[index] : error ? 'bg-red-200' : 'bg-slate-200',
              interactive ? 'cursor-pointer hover:opacity-80' : 'cursor-default',
            )}
          />
        ))}
        <span className={cn('ml-2 min-w-24 text-[13px] font-medium', picked ? 'text-slate-800' : 'text-slate-400')}>{picked?.label ?? 'Pick a level'}</span>
      </div>
      {showDescription && picked && <p className="text-xs text-slate-500">{picked.description}</p>}
      {error && error !== true && <p className="text-[13px] leading-5 text-red-600">{error}</p>}
    </div>
  )
}
