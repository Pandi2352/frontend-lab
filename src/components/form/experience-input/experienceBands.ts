export type ExperienceBand = { value: string; label: string; minYears: number; maxYears: number | null }

export const experienceBands: ExperienceBand[] = [
  { value: 'fresher', label: 'Fresher', minYears: 0, maxYears: 0 },
  { value: '0-1', label: '< 1 year', minYears: 0, maxYears: 1 },
  { value: '1-3', label: '1–3 years', minYears: 1, maxYears: 3 },
  { value: '3-5', label: '3–5 years', minYears: 3, maxYears: 5 },
  { value: '5-10', label: '5–10 years', minYears: 5, maxYears: 10 },
  { value: '10+', label: '10+ years', minYears: 10, maxYears: null },
]
