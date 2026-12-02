/*
  Slider for one value, or a range with two thumbs. Marks, value bubble, formatted values.
  Usage:
    <RangeSlider label="Travel" value={30} onChange={setTravel} max={100} step={5} formatValue={(v) => `${v}%`} />
    <RangeSlider label="Salary (lakh)" range value={[8, 15]} onChange={setRange} min={0} max={50} />
*/
import { useId, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'

type Common = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  min?: number
  max?: number
  step?: number
  /** Labels under the track, e.g. [0, 25, 50, 75, 100]. */
  marks?: number[]
  formatValue?: (value: number) => string
  /** Show the current value(s) next to the label. Default true. */
  showValue?: boolean
  onBlur?: () => void
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}
type Single = Common & { range?: false; value: number; onChange: (value: number) => void }
type Range = Common & { range: true; value: [number, number]; onChange: (value: [number, number]) => void }
export type RangeSliderProps = Single | Range

const thumb =
  'pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent focus-visible:outline-none ' +
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-600 [&::-webkit-slider-thumb]:bg-white ' +
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-blue-600 [&::-moz-range-thumb]:bg-white ' +
  'focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-blue-600 ' +
  'disabled:[&::-webkit-slider-thumb]:cursor-not-allowed disabled:[&::-webkit-slider-thumb]:border-slate-400'

export function RangeSlider(props: RangeSliderProps) {
  const { label, required = false, optional = false, helperText, error, min = 0, max = 100, step = 1, marks, formatValue = String, showValue = true, onBlur, disabled = false, ref, className } = props
  const id = useId()
  const [low, high] = props.range ? props.value : [min, props.value]
  const pct = (v: number) => ((v - min) / (max - min)) * 100
  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const valueText = props.range ? `${formatValue(low)} – ${formatValue(high)}` : formatValue(high)

  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      {(label != null || showValue) && (
        <div className="flex items-baseline justify-between gap-2">
          {label != null && (
            <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
              {label}
              {required && (
                <span aria-hidden="true" className="ml-0.5 text-red-600">
                  *
                </span>
              )}
              {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
            </span>
          )}
          {showValue && <span className="rounded bg-blue-50 px-1.5 text-sm font-semibold text-blue-700 tabular-nums">{valueText}</span>}
        </div>
      )}

      <div className={cn('relative h-5', disabled && 'opacity-50')}>
        {/* Track and the filled part */}
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-slate-200" />
        <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-blue-600" style={{ left: `${pct(low)}%`, right: `${100 - pct(high)}%` }} />

        {props.range && (
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={low}
            disabled={disabled}
            aria-labelledby={label != null ? `${id}-label` : undefined}
            aria-label={label == null ? 'Minimum' : undefined}
            aria-valuetext={`From ${formatValue(low)}`}
            onChange={(event) => props.onChange([Math.min(Number(event.target.value), high), high])}
            onBlur={onBlur}
            className={thumb}
          />
        )}
        <input
          ref={ref}
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          disabled={disabled}
          aria-labelledby={label != null ? `${id}-label` : undefined}
          aria-label={label == null ? 'Value' : undefined}
          aria-valuetext={props.range ? `To ${formatValue(high)}` : formatValue(high)}
          aria-describedby={message != null ? `${id}-message` : undefined}
          onChange={(event) => {
            const next = Number(event.target.value)
            if (props.range) props.onChange([low, Math.max(next, low)])
            else props.onChange(next)
          }}
          onBlur={onBlur}
          className={thumb}
        />
      </div>

      {marks && (
        <div aria-hidden="true" className="relative h-4 text-[11px] text-slate-500 tabular-nums">
          {marks.map((mark) => (
            <span key={mark} className="absolute -translate-x-1/2" style={{ left: `${pct(mark)}%` }}>
              {formatValue(mark)}
            </span>
          ))}
        </div>
      )}

      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
