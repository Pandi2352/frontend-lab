import checklist from '@docs/components/skill-level-selector.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SkillLevelSelectorPage() {
  return <Checklist title="Skill Level Selector" markdown={checklist} />
}
