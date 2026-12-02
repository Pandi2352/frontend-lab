import checklist from '@docs/components/card.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CardPage() {
  return <Checklist title="Card" markdown={checklist} />
}
