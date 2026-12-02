import checklist from '@docs/components/contact-method-selector.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function ContactMethodSelectorPage() {
  return <Checklist title="Contact Method Selector" markdown={checklist} />
}
