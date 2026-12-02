/*
  Expected last working day. Calculates it from the notice start and the notice length and offers it.
  Built from DatePicker (composition).
  Usage:
    <LastWorkingDatePicker value={date} onChange={setDate} noticeStart={resignedOn} noticeDays={60} />
*/
import type { ReactNode, Ref } from 'react'
import { DatePicker, addDays, addYears, compareDay, formatDate, startOfDay } from '@/components/form/date-picker'
import { cn } from '@/lib/cn'

export type LastWorkingDatePickerProps = {
  label?: string
  required?: boolean
  optional?: boolean
  error?: ReactNode
  value: Date | null
  onChange: (date: Date | null) => void
  onBlur?: () => void
  /** Day the notice period started (resignation). */
  noticeStart?: Date | null
  /** Notice length in days: with noticeStart gives the calculated date. */
  noticeDays?: number | null
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function LastWorkingDatePicker({ label = 'Expected last working date', required = false, optional = false, error, value, onChange, onBlur, noticeStart, noticeDays, disabled = false, ref, className }: LastWorkingDatePickerProps) {
  const today = startOfDay(new Date())
  const calculated = noticeStart && noticeDays != null ? addDays(noticeStart, noticeDays) : null
  const differs = calculated && value && compareDay(value, calculated) !== 0

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <DatePicker
        label={label}
        required={required}
        optional={optional}
        placeholder="Enter the date"
        minDate={noticeStart ? addDays(noticeStart, 1) : today}
        maxDate={addYears(today, 1)}
        minDateMessage="Must be after the notice start date"
        rangeStart={noticeStart}
        defaultMonth={calculated ?? noticeStart}
        helperText={calculated ? `Calculated: ${formatDate(calculated, 'DD/MM/YYYY')} (${noticeDays} days notice)` : 'Your last day at the current company'}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        ref={ref}
        disabled={disabled}
        error={error}
      />
      {calculated && (!value || differs) && !disabled && (
        <button type="button" onClick={() => onChange(calculated)} className="w-fit cursor-pointer text-[13px] font-medium text-blue-700 underline-offset-2 hover:underline">
          Use the calculated date
        </button>
      )}
    </div>
  )
}
