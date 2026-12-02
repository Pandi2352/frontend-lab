import checklist from '@docs/components/form-section.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FormSectionPage() {
  return <Checklist title="Form Section" markdown={checklist} />
}
