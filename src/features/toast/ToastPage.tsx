import checklist from '@docs/components/toast.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function ToastPage() {
  return <Checklist title="Toast" markdown={checklist} />
}
