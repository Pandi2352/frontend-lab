import checklist from '@docs/components/experience-input.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function ExperienceInputPage() {
  return <Checklist title="Experience Input" markdown={checklist} />
}
