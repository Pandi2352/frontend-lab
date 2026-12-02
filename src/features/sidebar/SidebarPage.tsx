import checklist from '@docs/components/sidebar.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SidebarPage() {
  return <Checklist title="Sidebar" markdown={checklist} />
}
