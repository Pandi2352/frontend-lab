import checklist from '@docs/components/district-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function DistrictSelectPage() {
  return <Checklist title="District Select" markdown={checklist} />
}
