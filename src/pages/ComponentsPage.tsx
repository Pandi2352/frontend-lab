import { Link } from 'react-router-dom'
import { componentSections } from '@/config/navigation'
import { PageHeader } from '@/components/layout/PageHeader'

/** "All components" page: every component from the sidebar, grouped by section. */
export function ComponentsPage() {
  return (
    <>
      <PageHeader title="All components" />
      <div className="space-y-10">
        {componentSections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 text-xs font-semibold tracking-[0.15em] text-slate-500 uppercase">
              {section.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 hover:border-blue-300 hover:bg-blue-50"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
