import checklist from '@docs/components/country-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CountrySelectPage() {
  return <Checklist title="Country Select" markdown={checklist} />
}
