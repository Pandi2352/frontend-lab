/*
  Two dates as a range (from – to) with the range highlighted in both calendars and the length shown.
  Built from two DatePickers (composition). Each side has its own error and ref.
  Usage:
    <DateRangePicker start={from} end={to} onStartChange={setFrom} onEndChange={setTo} startLabel="Notice start" endLabel="Last working day" />
*/
import type { ReactNode, Ref } from 'react'
import { DatePicker, addDays, compareDay, formatDuration } from '@/components/form/date-picker'
import { cn } from '@/lib/cn'

export type DateRangePickerProps = {
  start: Date | null
  end: Date | null
  onStartChange: (date: Date | null) => void
  onEndChange: (date: Date | null) => void
  onStartBlur?: () => void
  onEndBlur?: () => void
  startLabel?: string
  endLabel?: string
  startRequired?: boolean
  endRequired?: boolean
  startError?: ReactNode
  endError?: ReactNode
  minDate?: Date
  maxDate?: Date
  /** Help under the end date. */
  endHelperText?: ReactNode
  /** Length chip, e.g. "2 months". Default true. */
  showLength?: boolean
  startRef?: Ref<HTMLInputElement>
  endRef?: Ref<HTMLInputElement>
  disabled?: boolean
  className?: string
}

export function DateRangePicker({
  start,
  end,
  onStartChange,
  onEndChange,
  onStartBlur,
  onEndBlur,
  startLabel = 'From',
  endLabel = 'To',
  startRequired = false,
  endRequired = false,
  startError,
  endError,
  minDate,
  maxDate,
  endHelperText,
  showLength = true,
  startRef,
  endRef,
  disabled = false,
  className,
}: DateRangePickerProps) {
  const length = start && end && compareDay(end, start) > 0 ? formatDuration(start, end) : null
  return (
    <div className={cn('grid gap-4 sm:grid-cols-2', className)}>
      <DatePicker
        label={startLabel}
        required={startRequired}
        optional={!startRequired}
        placeholder="Enter the date"
        minDate={minDate}
        maxDate={end ? addDays(end, -1) : maxDate}
        maxDateMessage={`${startLabel} must be before ${endLabel.toLowerCase()}`}
        rangeEnd={end}
        value={start}
        onChange={onStartChange}
        onBlur={onStartBlur}
        ref={startRef}
        disabled={disabled}
        error={startError}
      />
      <DatePicker
        label={endLabel}
        required={endRequired}
        optional={!endRequired}
        placeholder="Enter the date"
        minDate={start ? addDays(start, 1) : minDate}
        maxDate={maxDate}
        minDateMessage={`${endLabel} must be after ${startLabel.toLowerCase()}`}
        rangeStart={start}
        defaultMonth={start}
        helperText={endHelperText}
        value={end}
        onChange={onEndChange}
        onBlur={onEndBlur}
        ref={endRef}
        disabled={disabled}
        error={endError}
      />
      {showLength && length && <span className="w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 sm:col-span-2">{length}</span>}
    </div>
  )
}
