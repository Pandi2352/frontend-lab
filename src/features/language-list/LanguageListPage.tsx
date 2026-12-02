import checklist from '@docs/components/language-list.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function LanguageListPage() {
  return <Checklist title="Language List" markdown={checklist} />
}
