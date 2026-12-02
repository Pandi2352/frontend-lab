import checklist from '@docs/components/certification-card.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CertificationCardPage() {
  return <Checklist title="Certification Card" markdown={checklist} />
}
