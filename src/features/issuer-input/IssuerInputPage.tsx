import checklist from '@docs/components/issuer-input.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function IssuerInputPage() {
  return <Checklist title="Issuer Input" markdown={checklist} />
}
