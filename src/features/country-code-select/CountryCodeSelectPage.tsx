import checklist from '@docs/components/country-code-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CountryCodeSelectPage() {
  return <Checklist title="Country Code Select" markdown={checklist} />
}
