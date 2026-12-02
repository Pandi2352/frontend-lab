import checklist from '@docs/components/emergency-contact-card.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmergencyContactCardPage() {
  return <Checklist title="Emergency Contact Card" markdown={checklist} />
}
