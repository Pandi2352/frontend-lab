/*
  Form progress.
  - vertical: list at the side (desktop), title + description, line between steps.
  - horizontal: row on top (few steps only).
  - compact: "Step 3 of 9 · Address" with a bar (phones / narrow screens).
  Finished steps are buttons (go back); steps ahead can't be clicked (not validated yet).
*/
import { HiCheck } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import type { FormStep } from '../steps'

type StepperProps = {
  steps: FormStep[]
  current: number
  onStepClick: (index: number) => void
  orientation?: 'horizontal' | 'vertical' | 'compact'
  className?: string
}

function Circle({ index, done, active }: { index: number; done: boolean; active: boolean }) {
  return (
    <span
      className={cn(
        'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
        done && 'border-blue-600 bg-blue-600 text-white',
        active && 'border-blue-600 bg-white text-blue-700',
        !done && !active && 'border-slate-300 bg-white text-slate-500',
      )}
    >
      {done ? <HiCheck aria-hidden="true" className="size-4" /> : index + 1}
    </span>
  )
}

export function Stepper({ steps, current, onStepClick, orientation = 'horizontal', className }: StepperProps) {
  if (orientation === 'compact') {
    const step = steps[current]
    const percent = Math.round(((current + 1) / steps.length) * 100)
    return (
      <nav aria-label="Form progress" className={cn('flex flex-col gap-2', className)}>
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm text-slate-600">
            Step {current + 1} of {steps.length} · <span className="font-semibold text-slate-900">{step.title}</span>
          </p>
          {current > 0 && (
            <button type="button" onClick={() => onStepClick(current - 1)} className="cursor-pointer text-[13px] font-medium text-blue-700 hover:underline">
              Previous: {steps[current - 1].title}
            </button>
          )}
        </div>
        <div role="progressbar" aria-label="Form progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={current + 1} aria-valuetext={`Step ${current + 1} of ${steps.length}`} className="h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-blue-600 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
      </nav>
    )
  }

  const vertical = orientation === 'vertical'

  return (
    <nav aria-label="Form progress" className={className}>
      <ol className={cn('flex', vertical ? 'flex-col' : 'items-start')}>
        {steps.map((step, index) => {
          const done = index < current
          const active = index === current
          const last = index === steps.length - 1

          const text = (
            <span className={cn('min-w-0 text-left', !vertical && 'hidden sm:block')}>
              <span className={cn('block text-sm font-semibold', active ? 'text-blue-700' : done ? 'text-slate-900' : 'text-slate-500')}>{step.title}</span>
              <span className="block truncate text-xs text-slate-500">{step.description}</span>
            </span>
          )
          const content = (
            <>
              <Circle index={index} done={done} active={active} />
              {text}
            </>
          )
          const row = cn('flex items-center gap-3', vertical && 'w-full rounded-md px-2 py-2', vertical && active && 'bg-blue-50')

          return (
            <li key={step.id} className={cn(vertical ? 'relative' : 'flex flex-1 items-center last:flex-none')}>
              {done ? (
                <button
                  type="button"
                  onClick={() => onStepClick(index)}
                  className={cn(row, 'cursor-pointer hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600', !vertical && 'rounded-md')}
                >
                  {content}
                  <span className="sr-only">(completed, go back to this step)</span>
                </button>
              ) : (
                <div className={row} aria-current={active ? 'step' : undefined}>
                  {content}
                </div>
              )}

              {!last &&
                (vertical ? (
                  // Line from this circle down to the next one.
                  <span aria-hidden="true" className={cn('absolute top-10 left-6 h-[calc(100%-2rem)] w-0.5 -translate-x-1/2 rounded-full', done ? 'bg-blue-600' : 'bg-slate-200')} />
                ) : (
                  <span aria-hidden="true" className={cn('mx-3 h-0.5 min-w-4 flex-1 rounded-full', done ? 'bg-blue-600' : 'bg-slate-200')} />
                ))}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
