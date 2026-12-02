/*
  Joining date + last working date + "I currently work here", with the duration below.
  A section made of two DatePickers and a CurrentlyWorkingCheckbox. Each part has its own value and error,
  so a form can check them separately.
  Usage:
    <EmploymentDateRange
      start={join} end={last} current={isCurrent}
      onStartChange={setJoin} onEndChange={setLast} onCurrentChange={setIsCurrent}
      startError={errors.join?.message} endError={errors.last?.message}
    />
*/
import type { ReactNode, Ref } from 'react'
import { DatePicker, addDays, compareDay, formatDuration, startOfDay } from '@/components/form/date-picker'
import { CurrentlyWorkingCheckbox } from '@/components/form/currently-working-checkbox'
import { cn } from '@/lib/cn'

export type EmploymentDateRangeProps = {
  start: Date | null
  end: Date | null
  /** Still working here: no end date. */
  current?: boolean
  onStartChange: (date: Date | null) => void
  onEndChange: (date: Date | null) => void
  onCurrentChange?: (current: boolean) => void
  onStartBlur?: () => void
  onEndBlur?: () => void
  startError?: ReactNode
  endError?: ReactNode
  /** Show the "currently working" box. Default true. */
  showCurrent?: boolean
  startLabel?: string
  endLabel?: string
  required?: boolean
  /** Earliest joining date (e.g. the day the person turned 14). */
  minStart?: Date
  startRef?: Ref<HTMLInputElement>
  endRef?: Ref<HTMLInputElement>
  disabled?: boolean
  className?: string
}

export function EmploymentDateRange({
  start,
  end,
  current = false,
  onStartChange,
  onEndChange,
  onCurrentChange,
  onStartBlur,
  onEndBlur,
  startError,
  endError,
  showCurrent = true,
  startLabel = 'Joining date',
  endLabel = 'Last working date',
  required = true,
  minStart,
  startRef,
  endRef,
  disabled = false,
  className,
}: EmploymentDateRangeProps) {
  const today = startOfDay(new Date())
  const effectiveEnd = current ? today : end
  const duration = start && effectiveEnd && compareDay(effectiveEnd, start) > 0 ? formatDuration(start, effectiveEnd) : null

  return (
    <div className={cn('grid gap-4 sm:grid-cols-2', className)}>
      <DatePicker
        label={startLabel}
        required={required}
        placeholder={`Enter the ${startLabel.toLowerCase()}`}
        showTodayButton={false}
        minDate={minStart}
        // Joining can't be after the end, nor in the future.
        maxDate={end && !current && compareDay(end, today) < 0 ? addDays(end, -1) : today}
        maxDateMessage={end && !current ? `${startLabel} must be before the ${endLabel.toLowerCase()}` : `${startLabel} can't be in the future`}
        minDateMessage={`${startLabel} is too early`}
        rangeEnd={effectiveEnd}
        value={start}
        onChange={onStartChange}
        onBlur={onStartBlur}
        ref={startRef}
        disabled={disabled}
        error={startError}
      />

      {current ? (
        // Still working: the end is "Present".
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-800">{endLabel}</span>
          <div className="flex h-10 items-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 text-sm text-slate-600">Present</div>
          <p className="text-[13px] leading-5 text-slate-500">You still work here</p>
        </div>
      ) : (
        <DatePicker
          label={endLabel}
          required={required}
          placeholder={`Enter the ${endLabel.toLowerCase()}`}
          showTodayButton
          minDate={start ? addDays(start, 1) : minStart}
          maxDate={today}
          minDateMessage={`${endLabel} must be after the ${startLabel.toLowerCase()}`}
          maxDateMessage={`${endLabel} can't be in the future`}
          rangeStart={start}
          defaultMonth={start}
          value={end}
          onChange={onEndChange}
          onBlur={onEndBlur}
          ref={endRef}
          disabled={disabled}
          error={endError}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
        {showCurrent && onCurrentChange ? <CurrentlyWorkingCheckbox checked={current} onChange={onCurrentChange} disabled={disabled} /> : <span />}
        {duration && (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {duration}
            {current && ' so far'}
          </span>
        )}
      </div>
    </div>
  )
}
