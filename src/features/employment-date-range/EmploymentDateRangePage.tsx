import checklist from '@docs/components/employment-date-range.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmploymentDateRangePage() {
  return <Checklist title="Employment Date Range" markdown={checklist} />
}
