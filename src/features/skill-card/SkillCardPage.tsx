import checklist from '@docs/components/skill-card.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SkillCardPage() {
  return <Checklist title="Skill Card" markdown={checklist} />
}
