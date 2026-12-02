import checklist from '@docs/components/company-autocomplete.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CompanyAutocompletePage() {
  return <Checklist title="Company Autocomplete" markdown={checklist} />
}
