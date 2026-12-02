import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { HiChevronDown, HiChevronLeft, HiChevronRight } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import {
  addDays,
  addMonths,
  addYears,
  clampDate,
  compareDay,
  daysInMonth,
  getCalendarDays,
  isSameDay,
  startOfDay,
} from './dateUtils'

export type CalendarView = 'day' | 'month' | 'year'

type CalendarProps = {
  id: string
  value: Date | null
  minDate?: Date
  maxDate?: Date
  isDateDisabled?: (date: Date) => boolean
  locale: string
  weekStartsOn: 0 | 1
  /** View when there is no value yet. "year" is best for date of birth. */
  openTo: CalendarView
  /** Move keyboard focus into the calendar when it opens. */
  autoFocus: boolean
  showTodayButton: boolean
  /** Range mode: the other end of the period (for an end-date picker). Days between are highlighted. */
  rangeStart?: Date | null
  /** Range mode: the other end of the period (for a start-date picker). */
  rangeEnd?: Date | null
  /** Month to show when there is no value yet, e.g. the start date for an end-date picker. */
  defaultMonth?: Date | null
  className?: string
  onSelect: (date: Date) => void
  onClear: () => void
  onClose: () => void
}

const navButton =
  'inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'

const cellFocus = 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600'

/** The popup panel: day grid, month grid and year grid with full keyboard support. */
export function Calendar({
  id,
  value,
  minDate,
  maxDate,
  isDateDisabled,
  locale,
  weekStartsOn,
  openTo,
  autoFocus,
  showTodayButton,
  rangeStart,
  rangeEnd,
  defaultMonth,
  className,
  onSelect,
  onClear,
  onClose,
}: CalendarProps) {
  const today = startOfDay(new Date())
  const [view, setView] = useState<CalendarView>(value ? 'day' : openTo)
  // The day / month / year that has keyboard focus. It also decides which month or year page is shown.
  const [focused, setFocused] = useState(() => clampDate(value ?? defaultMonth ?? today, minDate, maxDate))
  // Day under the mouse: previews the range before clicking.
  const [hovered, setHovered] = useState<Date | null>(null)

  // Range: the other end comes from props, this end is the hovered day or the value.
  const rangeMode = rangeStart !== undefined || rangeEnd !== undefined
  const candidate = hovered ?? value
  const rangeFrom = rangeStart !== undefined ? rangeStart : candidate
  const rangeTo = rangeEnd !== undefined ? rangeEnd : candidate
  const hasRange = rangeMode && rangeFrom != null && rangeTo != null && compareDay(rangeFrom, rangeTo) <= 0
  const panelRef = useRef<HTMLDivElement>(null)
  const shouldFocus = useRef(autoFocus)
  const titleId = `${id}-title`

  // After keyboard moves, put DOM focus on the active cell.
  useEffect(() => {
    if (shouldFocus.current) panelRef.current?.querySelector<HTMLElement>('[data-active="true"]')?.focus()
  }, [focused, view])

  const format = useMemo(
    () => ({
      monthYear: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      monthShort: new Intl.DateTimeFormat(locale, { month: 'short' }),
      monthLong: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      weekdayShort: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      weekdayLong: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
      full: new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      short: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }),
    }),
    [locale],
  )

  const isDayDisabled = (day: Date) =>
    (minDate != null && compareDay(day, minDate) < 0) ||
    (maxDate != null && compareDay(day, maxDate) > 0) ||
    Boolean(isDateDisabled?.(day))

  const isMonthDisabled = (year: number, month: number) =>
    (minDate != null && compareDay(new Date(year, month + 1, 0), minDate) < 0) ||
    (maxDate != null && compareDay(new Date(year, month, 1), maxDate) > 0)

  const isYearDisabled = (year: number) =>
    (minDate != null && year < minDate.getFullYear()) || (maxDate != null && year > maxDate.getFullYear())

  const year = focused.getFullYear()
  const pageStart = Math.floor(year / 12) * 12

  const move = (date: Date, focusCell = true) => {
    shouldFocus.current = focusCell
    setFocused(clampDate(date, minDate, maxDate))
  }

  // Header: title and previous / next for the current view.
  const header = {
    day: {
      title: format.monthYear.format(focused),
      prev: addMonths(focused, -1),
      next: addMonths(focused, 1),
      prevDisabled: isMonthDisabled(addMonths(focused, -1).getFullYear(), addMonths(focused, -1).getMonth()),
      nextDisabled: isMonthDisabled(addMonths(focused, 1).getFullYear(), addMonths(focused, 1).getMonth()),
      label: 'month',
    },
    month: {
      title: String(year),
      prev: addYears(focused, -1),
      next: addYears(focused, 1),
      prevDisabled: isYearDisabled(year - 1),
      nextDisabled: isYearDisabled(year + 1),
      label: 'year',
    },
    year: {
      title: `${pageStart} – ${pageStart + 11}`,
      prev: addYears(focused, -12),
      next: addYears(focused, 12),
      prevDisabled: isYearDisabled(pageStart - 1),
      nextDisabled: isYearDisabled(pageStart + 12),
      label: '12 years',
    },
  }[view]

  const handleGridKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> =
      view === 'day'
        ? { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
        : { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }
    const shiftBy = (amount: number) =>
      view === 'day' ? addDays(focused, amount) : view === 'month' ? addMonths(focused, amount) : addYears(focused, amount)
    const weekIndex = (focused.getDay() - weekStartsOn + 7) % 7
    const page = (direction: 1 | -1) =>
      view === 'day'
        ? event.shiftKey
          ? addYears(focused, direction)
          : addMonths(focused, direction)
        : view === 'month'
          ? addYears(focused, direction)
          : addYears(focused, direction * 12)

    let next: Date | null = null
    if (event.key in steps) next = shiftBy(steps[event.key])
    else if (event.key === 'Home' && view === 'day') next = addDays(focused, -weekIndex)
    else if (event.key === 'End' && view === 'day') next = addDays(focused, 6 - weekIndex)
    else if (event.key === 'PageUp') next = page(-1)
    else if (event.key === 'PageDown') next = page(1)
    if (!next) return

    event.preventDefault()
    move(next)
  }

  const pickMonth = (month: number) => {
    const day = Math.min(focused.getDate(), daysInMonth(year, month))
    shouldFocus.current = true
    setFocused(clampDate(new Date(year, month, day), minDate, maxDate))
    setView('day')
  }

  const pickYear = (pickedYear: number) => {
    const day = Math.min(focused.getDate(), daysInMonth(pickedYear, focused.getMonth()))
    shouldFocus.current = true
    setFocused(clampDate(new Date(pickedYear, focused.getMonth(), day), minDate, maxDate))
    setView('month')
  }

  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + ((weekStartsOn + i) % 7))) // 7 Jan 2024 = Sunday
  const days = getCalendarDays(focused, weekStartsOn)
  const weeks = Array.from({ length: 6 }, (_, i) => days.slice(i * 7, i * 7 + 7))

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-label="Choose date"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          onClose()
        }
      }}
      className={cn(
        'z-50 w-76 rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none',
        className,
      )}
    >
      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => move(header.prev, false)}
          disabled={header.prevDisabled}
          aria-label={`Previous ${header.label}`}
          className={navButton}
        >
          <HiChevronLeft aria-hidden="true" className="size-4" />
        </button>

        <button
          type="button"
          id={titleId}
          aria-live="polite"
          disabled={view === 'year'}
          onClick={() => {
            shouldFocus.current = false
            setView(view === 'day' ? 'month' : 'year')
          }}
          aria-label={view === 'year' ? undefined : `${header.title}, choose ${view === 'day' ? 'month' : 'year'}`}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:hover:bg-transparent"
        >
          {header.title}
          {view !== 'year' && <HiChevronDown aria-hidden="true" className="size-3.5 text-slate-500" />}
        </button>

        <button
          type="button"
          onClick={() => move(header.next, false)}
          disabled={header.nextDisabled}
          aria-label={`Next ${header.label}`}
          className={navButton}
        >
          <HiChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>

      {/* Day view */}
      {view === 'day' && (
        <table
          role="grid"
          aria-labelledby={titleId}
          onKeyDown={handleGridKeyDown}
          onMouseLeave={() => setHovered(null)}
          className="w-full border-collapse"
        >
          <thead>
            <tr>
              {weekdays.map((weekday) => (
                <th
                  key={weekday.getDay()}
                  scope="col"
                  abbr={format.weekdayLong.format(weekday)}
                  className="pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase"
                >
                  {format.weekdayShort.format(weekday).slice(0, 2)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0].toISOString()}>
                {week.map((day) => {
                  const selected = isSameDay(day, value)
                  const active = isSameDay(day, focused)
                  const isToday = isSameDay(day, today)
                  const outside = day.getMonth() !== focused.getMonth()
                  const disabled = isDayDisabled(day)
                  // Range highlight
                  const inRange = hasRange && compareDay(day, rangeFrom) >= 0 && compareDay(day, rangeTo) <= 0
                  const isFrom = hasRange && isSameDay(day, rangeFrom)
                  const isTo = hasRange && isSameDay(day, rangeTo)
                  // The other picker's date (e.g. the start date inside the end-date calendar).
                  const isOtherEnd = !selected && (isSameDay(day, rangeStart) || isSameDay(day, rangeEnd))

                  return (
                    <td key={day.toISOString()} role="gridcell" aria-selected={selected || undefined} className="px-0 py-0.5 text-center">
                      <div
                        className={cn(
                          inRange && 'bg-blue-50',
                          isFrom && 'rounded-l-full',
                          isTo && 'rounded-r-full',
                        )}
                      >
                      <button
                        type="button"
                        tabIndex={active ? 0 : -1}
                        data-active={active ? 'true' : undefined}
                        aria-label={format.full.format(day)}
                        aria-disabled={disabled || undefined}
                        aria-current={isToday ? 'date' : undefined}
                        onClick={() => !disabled && onSelect(day)}
                        onFocus={() => !active && setFocused(day)}
                        onMouseEnter={() => rangeMode && setHovered(disabled ? null : day)}
                        className={cn(
                          'relative mx-auto flex size-9 items-center justify-center rounded-full text-sm tabular-nums transition-colors',
                          cellFocus,
                          isOtherEnd
                            ? 'cursor-not-allowed bg-blue-100 font-semibold text-blue-800'
                            : disabled
                              ? 'cursor-not-allowed text-slate-300 line-through'
                              : selected
                                ? 'cursor-pointer bg-blue-600 font-semibold text-white hover:bg-blue-700'
                                : cn(
                                    'cursor-pointer',
                                    inRange ? 'hover:bg-blue-100' : 'hover:bg-slate-100',
                                    outside ? 'text-slate-400' : 'text-slate-800',
                                  ),
                          isToday && !selected && !isOtherEnd && 'font-semibold text-blue-700',
                        )}
                      >
                        {day.getDate()}
                        {/* Small dot under today */}
                        {isToday && (
                          <span
                            aria-hidden="true"
                            className={cn('absolute bottom-1 size-1 rounded-full', selected ? 'bg-white' : 'bg-blue-600')}
                          />
                        )}
                      </button>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Month view */}
      {view === 'month' && (
        <div role="grid" aria-labelledby={titleId} onKeyDown={handleGridKeyDown} className="grid grid-cols-3 gap-2 py-1">
          {Array.from({ length: 12 }, (_, month) => {
            const date = new Date(year, month, 1)
            const selected = value != null && value.getFullYear() === year && value.getMonth() === month
            const active = focused.getMonth() === month
            const disabled = isMonthDisabled(year, month)
            return (
              <button
                key={month}
                type="button"
                role="gridcell"
                tabIndex={active ? 0 : -1}
                data-active={active ? 'true' : undefined}
                aria-selected={selected}
                aria-label={format.monthLong.format(date)}
                aria-disabled={disabled || undefined}
                onClick={() => !disabled && pickMonth(month)}
                className={cn(
                  'h-11 rounded-lg text-sm transition-colors',
                  cellFocus,
                  disabled
                    ? 'cursor-not-allowed text-slate-300'
                    : selected
                      ? 'cursor-pointer bg-blue-600 font-semibold text-white hover:bg-blue-700'
                      : 'cursor-pointer text-slate-800 hover:bg-slate-100',
                )}
              >
                {format.monthShort.format(date)}
              </button>
            )
          })}
        </div>
      )}

      {/* Year view */}
      {view === 'year' && (
        <div role="grid" aria-labelledby={titleId} onKeyDown={handleGridKeyDown} className="grid grid-cols-3 gap-2 py-1">
          {Array.from({ length: 12 }, (_, i) => {
            const itemYear = pageStart + i
            const selected = value?.getFullYear() === itemYear
            const active = year === itemYear
            const disabled = isYearDisabled(itemYear)
            const isCurrentYear = itemYear === today.getFullYear()
            return (
              <button
                key={itemYear}
                type="button"
                role="gridcell"
                tabIndex={active ? 0 : -1}
                data-active={active ? 'true' : undefined}
                aria-selected={selected}
                aria-disabled={disabled || undefined}
                onClick={() => !disabled && pickYear(itemYear)}
                className={cn(
                  'h-11 rounded-lg text-sm tabular-nums transition-colors',
                  cellFocus,
                  disabled
                    ? 'cursor-not-allowed text-slate-300'
                    : selected
                      ? 'cursor-pointer bg-blue-600 font-semibold text-white hover:bg-blue-700'
                      : cn('cursor-pointer hover:bg-slate-100', isCurrentYear ? 'font-semibold text-blue-700' : 'text-slate-800'),
                )}
              >
                {itemYear}
              </button>
            )
          })}
        </div>
      )}

      {/* Footer */}
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
        <span className="truncate text-xs text-slate-500">{value ? format.short.format(value) : 'No date selected'}</span>
        <div className="flex shrink-0 gap-1">
          {value && (
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Clear
            </button>
          )}
          {showTodayButton && !isDayDisabled(today) && (
            <button
              type="button"
              onClick={() => onSelect(today)}
              className="cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Today
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
