/*
  Issue date + expiry date + "Does not expire". Shows Valid / Expiring soon / Expired.
  Two DatePickers and a checkbox; each part has its own value and error.
  Usage:
    <CertificationDateRange issue={issued} expiry={expires} noExpiry={never}
      onIssueChange={setIssued} onExpiryChange={setExpires} onNoExpiryChange={setNever} />
*/
import type { ReactNode, Ref } from 'react'
import { HiCheck } from 'react-icons/hi2'
import { DatePicker, addDays, addYears, compareDay, startOfDay } from '@/components/form/date-picker'
import { cn } from '@/lib/cn'

export type CertificationDateRangeProps = {
  issue: Date | null
  expiry: Date | null
  noExpiry: boolean
  onIssueChange: (date: Date | null) => void
  onExpiryChange: (date: Date | null) => void
  onNoExpiryChange: (value: boolean) => void
  onIssueBlur?: () => void
  onExpiryBlur?: () => void
  issueError?: ReactNode
  expiryError?: ReactNode
  /** Earliest issue date. */
  minIssue?: Date
  issueRef?: Ref<HTMLInputElement>
  expiryRef?: Ref<HTMLInputElement>
  className?: string
}

const DAY = 86_400_000

export function CertificationDateRange({
  issue,
  expiry,
  noExpiry,
  onIssueChange,
  onExpiryChange,
  onNoExpiryChange,
  onIssueBlur,
  onExpiryBlur,
  issueError,
  expiryError,
  minIssue,
  issueRef,
  expiryRef,
  className,
}: CertificationDateRangeProps) {
  const today = startOfDay(new Date())
  const daysLeft = expiry && !noExpiry ? Math.round(compareDay(expiry, today) / DAY) : null
  const status = noExpiry ? 'lifetime' : daysLeft == null ? null : daysLeft < 0 ? 'expired' : daysLeft <= 90 ? 'soon' : 'valid'

  return (
    <div className={cn('grid gap-4 sm:grid-cols-2', className)}>
      <DatePicker
        label="Issue date"
        required
        placeholder="Enter the issue date"
        showTodayButton
        minDate={minIssue}
        maxDate={today}
        maxDateMessage="Issue date can't be in the future"
        rangeEnd={noExpiry ? null : expiry}
        value={issue}
        onChange={onIssueChange}
        onBlur={onIssueBlur}
        ref={issueRef}
        error={issueError}
      />
      {noExpiry ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-800">Expiry date</span>
          <div className="flex h-10 items-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 text-sm text-slate-600">Does not expire</div>
        </div>
      ) : (
        <DatePicker
          label="Expiry date"
          optional
          placeholder="Enter the expiry date"
          showTodayButton={false}
          minDate={issue ? addDays(issue, 1) : undefined}
          maxDate={addYears(today, 20)}
          minDateMessage="Expiry date must be after the issue date"
          rangeStart={issue}
          defaultMonth={issue ? addYears(issue, 3) : null}
          value={expiry}
          onChange={onExpiryChange}
          onBlur={onExpiryBlur}
          ref={expiryRef}
          error={expiryError}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-800">
          <span className="relative inline-flex">
            <input
              type="checkbox"
              checked={noExpiry}
              onChange={(event) => onNoExpiryChange(event.target.checked)}
              className="peer size-[18px] cursor-pointer appearance-none rounded border border-slate-400 bg-white checked:border-blue-600 checked:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            />
            <HiCheck aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block" />
          </span>
          This certification does not expire
        </label>
        {status && (
          <span
            role="status"
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-medium',
              status === 'expired' && 'bg-red-50 text-red-700',
              status === 'soon' && 'bg-amber-50 text-amber-800',
              (status === 'valid' || status === 'lifetime') && 'bg-green-50 text-green-700',
            )}
          >
            {status === 'expired' && `Expired ${-(daysLeft as number)} days ago`}
            {status === 'soon' && `Expires in ${daysLeft} days`}
            {status === 'valid' && 'Valid'}
            {status === 'lifetime' && 'Lifetime'}
          </span>
        )}
      </div>
    </div>
  )
}
