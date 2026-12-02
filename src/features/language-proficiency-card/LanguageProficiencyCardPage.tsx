import checklist from '@docs/components/language-proficiency-card.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function LanguageProficiencyCardPage() {
  return <Checklist title="Language Proficiency Card" markdown={checklist} />
}
