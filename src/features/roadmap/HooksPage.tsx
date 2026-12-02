import markdown from '@docs/guides/hooks.md?raw'
import { MarkdownDoc } from '@/components/docs/MarkdownDoc'

// The real hook files, shown under each hook ("src/hooks/useDebounce.ts" -> source).
const sources = import.meta.glob<string>('/src/hooks/use*.ts', { query: '?raw', import: 'default', eager: true })
const files = Object.fromEntries(Object.entries(sources).map(([path, code]) => [path.slice(1), code]))

export function HooksPage() {
  return <MarkdownDoc markdown={markdown} files={files} />
}
