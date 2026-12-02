/*
  Experience level as chips: Fresher, < 1 year, 1–3, 3–5, 5–10, 10+ years.
  Good for filters and quick forms where an exact number is not needed.
  Usage:
    <ExperienceInput value={band} onChange={setBand} />
    <ExperienceInput multiple value={bands} onChange={setBands} label="Experience (filter)" />
*/
import { useId, type ReactNode } from 'react'
import { HiCheck } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { experienceBands, type ExperienceBand } from './experienceBands'

type Common = { label?: ReactNode; helperText?: ReactNode; error?: ReactNode; bands?: ExperienceBand[]; disabled?: boolean; className?: string }
type Single = Common & { multiple?: false; value?: string | null; onChange?: (value: string) => void }
type Multiple = Common & { multiple: true; value?: string[]; onChange?: (value: string[]) => void }
export type ExperienceInputProps = Single | Multiple

export function ExperienceInput(props: ExperienceInputProps) {
  const { label = 'Experience', helperText, error, bands = experienceBands, disabled = false, className } = props
  const labelId = useId()
  const selected = props.multiple ? (props.value ?? []) : props.value ? [props.value] : []
  const message = error ? (error === true ? null : error) : (helperText ?? null)

  const toggle = (band: string) => {
    if (props.multiple) props.onChange?.(selected.includes(band) ? selected.filter((v) => v !== band) : [...selected, band])
    else props.onChange?.(band)
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <span id={labelId} className="text-sm font-medium text-slate-800">
        {label}
      </span>
      <div role={props.multiple ? 'group' : 'radiogroup'} aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {bands.map((band) => {
          const isOn = selected.includes(band.value)
          return (
            <button
              key={band.value}
              type="button"
              role={props.multiple ? undefined : 'radio'}
              aria-checked={props.multiple ? undefined : isOn}
              aria-pressed={props.multiple ? isOn : undefined}
              disabled={disabled}
              onClick={() => toggle(band.value)}
              className={cn(
                'inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-3 text-[13px] font-medium transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
                isOn ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
              )}
            >
              {isOn && <HiCheck aria-hidden="true" className="size-3.5" />}
              {band.label}
            </button>
          )
        })}
      </div>
      {message != null && <p className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>{message}</p>}
    </div>
  )
}
