import checklist from '@docs/components/skeleton.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SkeletonPage() {
  return <Checklist title="Skeleton" markdown={checklist} />
}
