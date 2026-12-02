import checklist from '@docs/components/autocomplete.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function AutocompletePage() {
  return <Checklist title="Autocomplete" markdown={checklist} />
}
