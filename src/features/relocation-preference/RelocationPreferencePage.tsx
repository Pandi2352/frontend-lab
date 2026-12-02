import checklist from '@docs/components/relocation-preference.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function RelocationPreferencePage() {
  return <Checklist title="Relocation Preference" markdown={checklist} />
}
