import checklist from '@docs/components/input.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function InputPage() {
  return <Checklist title="Input" markdown={checklist} />
}
