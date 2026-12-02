import checklist from '@docs/components/drawer.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function DrawerPage() {
  return <Checklist title="Drawer / Sheet" markdown={checklist} />
}
