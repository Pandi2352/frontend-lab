import checklist from '@docs/components/notice-period-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function NoticePeriodSelectPage() {
  return <Checklist title="Notice Period Select" markdown={checklist} />
}
