import checklist from '@docs/components/verification-badge.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function VerificationBadgePage() {
  return <Checklist title="Verification Badge" markdown={checklist} />
}
