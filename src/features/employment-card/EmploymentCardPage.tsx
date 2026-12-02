import checklist from '@docs/components/employment-card.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmploymentCardPage() {
  return <Checklist title="Employment Card" markdown={checklist} />
}
