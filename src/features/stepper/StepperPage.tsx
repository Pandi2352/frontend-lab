import checklist from '@docs/components/stepper.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function StepperPage() {
  return <Checklist title="Stepper" markdown={checklist} />
}
