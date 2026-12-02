import checklist from '@docs/components/certification-date-range.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CertificationDateRangePage() {
  return <Checklist title="Certification Date Range" markdown={checklist} />
}
