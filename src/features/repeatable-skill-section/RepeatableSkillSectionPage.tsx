import checklist from '@docs/components/repeatable-skill-section.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function RepeatableSkillSectionPage() {
  return <Checklist title="Repeatable Skill Section" markdown={checklist} />
}
