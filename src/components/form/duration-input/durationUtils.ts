export type Duration = { years: number; months: number }

/** "3 years 4 months", "1 year", "0 months". */
export function formatDurationValue(duration: Duration | null | undefined) {
  if (!duration) return ''
  const part = (n: number, word: string) => (n ? `${n} ${word}${n === 1 ? '' : 's'}` : '')
  return [part(duration.years, 'year'), part(duration.months, 'month')].filter(Boolean).join(' ') || '0 months'
}
