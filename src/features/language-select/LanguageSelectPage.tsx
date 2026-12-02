import checklist from '@docs/components/language-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function LanguageSelectPage() {
  return <Checklist title="Language Select" markdown={checklist} />
}
