import checklist from '@docs/components/employment-status-selector.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmploymentStatusSelectorPage() {
  return <Checklist title="Employment Status Selector" markdown={checklist} />
}
