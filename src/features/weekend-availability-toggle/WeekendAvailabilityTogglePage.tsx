import checklist from '@docs/components/weekend-availability-toggle.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function WeekendAvailabilityTogglePage() {
  return <Checklist title="Weekend Availability Toggle" markdown={checklist} />
}
