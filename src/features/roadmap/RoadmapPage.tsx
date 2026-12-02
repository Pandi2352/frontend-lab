import { Link, useParams } from 'react-router-dom'
import { Checklist } from '@/components/docs/Checklist'
import { MarkdownDoc } from '@/components/docs/MarkdownDoc'

// Every phase file in docs/roadmap, loaded as text ("00-overview.md" -> slug "overview").
const files = import.meta.glob<string>('@docs/roadmap/*.md', { query: '?raw', import: 'default', eager: true })
const phases = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, markdown]) => ({ slug: path.split('/').pop()!.replace(/^\d+-|\.md$/g, ''), markdown }))

// Guides (docs/guides/<slug>.md) shown with tables and sections instead of the checklist layout.
const guides = import.meta.glob<string>('@docs/guides/*.md', { query: '?raw', import: 'default', eager: true })
const guideFor = (slug: string) => Object.entries(guides).find(([path]) => path.endsWith(`/${slug}.md`))?.[1]

export function RoadmapPage() {
  const { slug = 'overview' } = useParams()
  const guide = guideFor(slug)
  if (guide) return <MarkdownDoc markdown={guide} />

  const index = phases.findIndex((phase) => phase.slug === slug)
  const phase = phases[index]

  if (!phase) {
    return (
      <p className="text-sm text-slate-600">
        This roadmap page does not exist.{' '}
        <Link to="/roadmap/overview" className="font-medium text-blue-700 hover:underline">
          Go to the overview
        </Link>
      </p>
    )
  }

  const title = phase.markdown.match(/^# (.+)$/m)?.[1] ?? slug
  const prev = phases[index - 1]
  const next = phases[index + 1]
  const linkClass = 'rounded-md px-2 py-1 text-sm font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600'

  return (
    <div className="space-y-4">
      <Checklist title={index > 0 ? `${index}. ${title}` : `Roadmap: ${title}`} markdown={phase.markdown} />
      <nav aria-label="Roadmap phases" className="flex justify-between gap-3 border-t border-slate-200 pt-3">
        {prev ? <Link to={`/roadmap/${prev.slug}`} className={linkClass}>← {prev.markdown.match(/^# (.+)$/m)?.[1]}</Link> : <span />}
        {next && <Link to={`/roadmap/${next.slug}`} className={linkClass}>{next.markdown.match(/^# (.+)$/m)?.[1]} →</Link>}
      </nav>
    </div>
  )
}
