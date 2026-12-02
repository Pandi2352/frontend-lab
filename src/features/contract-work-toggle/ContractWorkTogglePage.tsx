import checklist from '@docs/components/contract-work-toggle.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function ContractWorkTogglePage() {
  return <Checklist title="Contract Work Toggle" markdown={checklist} />
}
