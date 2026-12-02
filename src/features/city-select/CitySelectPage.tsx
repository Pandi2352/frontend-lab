import checklist from '@docs/components/city-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CitySelectPage() {
  return <Checklist title="City Select" markdown={checklist} />
}
