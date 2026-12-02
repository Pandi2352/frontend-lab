import checklist from '@docs/components/skill-list.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SkillListPage() {
  return <Checklist title="Skill List" markdown={checklist} />
}
