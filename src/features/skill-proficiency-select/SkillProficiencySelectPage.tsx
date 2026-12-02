import checklist from '@docs/components/skill-proficiency-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SkillProficiencySelectPage() {
  return <Checklist title="Skill Proficiency Select" markdown={checklist} />
}
