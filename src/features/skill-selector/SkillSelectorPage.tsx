import checklist from '@docs/components/skill-selector.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SkillSelectorPage() {
  return <Checklist title="Skill Selector" markdown={checklist} />
}
