import checklist from '@docs/components/certification-list.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CertificationListPage() {
  return <Checklist title="Certification List" markdown={checklist} />
}
