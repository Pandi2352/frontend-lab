/** Date helpers for the DatePicker. All dates are local, at midnight (no time part). */

export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate()

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** Adds months and keeps the day inside the new month (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date: Date, months: number) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const day = Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth()))
  return new Date(target.getFullYear(), target.getMonth(), day)
}

export const addYears = (date: Date, years: number) => addMonths(date, years * 12)

/** Negative: a is before b. 0: same day. Positive: a is after b. */
export const compareDay = (a: Date, b: Date) => startOfDay(a).getTime() - startOfDay(b).getTime()

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined) {
  if (!a || !b) return a == b
  return compareDay(a, b) === 0
}

export function clampDate(date: Date, min?: Date, max?: Date) {
  if (min && compareDay(date, min) < 0) return startOfDay(min)
  if (max && compareDay(date, max) > 0) return startOfDay(max)
  return date
}

/** 42 days (6 weeks) for a month grid, starting on weekStartsOn (0 = Sunday, 1 = Monday). */
export function getCalendarDays(month: Date, weekStartsOn: 0 | 1) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const start = addDays(first, -offset)
  return Array.from({ length: 42 }, (_, i) => addDays(start, i))
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

export function formatDate(date: Date, format: DateFormat) {
  const dd = pad(date.getDate())
  const mm = pad(date.getMonth() + 1)
  const yyyy = pad(date.getFullYear(), 4)
  if (format === 'MM/DD/YYYY') return `${mm}/${dd}/${yyyy}`
  if (format === 'YYYY-MM-DD') return `${yyyy}-${mm}-${dd}`
  return `${dd}/${mm}/${yyyy}`
}

/**
 * Keeps digits only and adds separators: "12031998" -> "12/03/1998".
 * Never adds a trailing separator, so Backspace works naturally.
 */
export function maskDateInput(text: string, format: DateFormat) {
  const digits = text.replace(/\D/g, '').slice(0, 8)
  if (format === 'YYYY-MM-DD') {
    return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean).join('-')
  }
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('/')
}

/** Returns a Date for a complete, real date (31/02 is rejected), otherwise null. */
export function parseDate(text: string, format: DateFormat) {
  const digits = text.replace(/\D/g, '')
  if (digits.length !== 8) return null

  const [year, month, day] =
    format === 'YYYY-MM-DD'
      ? [+digits.slice(0, 4), +digits.slice(4, 6), +digits.slice(6, 8)]
      : format === 'MM/DD/YYYY'
        ? [+digits.slice(4, 8), +digits.slice(0, 2), +digits.slice(2, 4)]
        : [+digits.slice(4, 8), +digits.slice(2, 4), +digits.slice(0, 2)]

  if (year < 1000) return null
  const date = new Date(year, month - 1, day)
  const real = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  return real ? date : null
}

/** Full years between birth and today. */
export function getAge(birth: Date, today = new Date()) {
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--
  return age
}

/** "1998-03-12" – safe to send to an API (no time zone shift). */
export const toISODate = (date: Date) => formatDate(date, 'YYYY-MM-DD')

/** Whole years, months and days from start to end, e.g. { years: 2, months: 3, days: 5 }. */
export function getDuration(start: Date, end: Date) {
  // Whole months first (addMonths keeps the day inside short months), then the days left over.
  let totalMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  if (compareDay(addMonths(start, totalMonths), end) > 0) totalMonths--
  const anchor = addMonths(start, totalMonths)
  const days = Math.round(compareDay(end, anchor) / 86_400_000) // round: daylight saving days are 23 or 25 hours
  return { years: Math.floor(totalMonths / 12), months: totalMonths % 12, days }
}

/** "2 years, 3 months, 5 days" (empty parts are skipped). */
export function formatDuration(start: Date, end: Date) {
  const { years, months, days } = getDuration(start, end)
  const part = (n: number, word: string) => (n ? `${n} ${word}${n === 1 ? '' : 's'}` : null)
  return [part(years, 'year'), part(months, 'month'), part(days, 'day')].filter(Boolean).join(', ') || '0 days'
}
