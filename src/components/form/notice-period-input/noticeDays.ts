export type NoticeUnit = 'days' | 'weeks' | 'months'
export type NoticePeriodValue = { amount: number | null; unit: NoticeUnit }

/** Notice length in days (a month counts as 30). */
export const noticeDays = (value: NoticePeriodValue | null | undefined) =>
  value?.amount == null ? null : value.amount * (value.unit === 'weeks' ? 7 : value.unit === 'months' ? 30 : 1)
