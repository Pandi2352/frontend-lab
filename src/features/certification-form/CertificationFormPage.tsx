import checklist from '@docs/components/certification-form.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CertificationFormPage() {
  return <Checklist title="Certification Form" markdown={checklist} />
}
