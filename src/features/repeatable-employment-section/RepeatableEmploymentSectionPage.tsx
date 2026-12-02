import checklist from '@docs/components/repeatable-employment-section.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function RepeatableEmploymentSectionPage() {
  return <Checklist title="Repeatable Employment Section" markdown={checklist} />
}
