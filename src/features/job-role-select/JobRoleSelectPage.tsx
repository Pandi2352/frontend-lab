import checklist from '@docs/components/job-role-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function JobRoleSelectPage() {
  return <Checklist title="Job Role Select" markdown={checklist} />
}
