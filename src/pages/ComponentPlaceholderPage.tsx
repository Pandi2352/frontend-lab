import { useLocation } from 'react-router-dom'
import { findNavItem } from '@/config/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { NotFoundPage } from './NotFoundPage'

/** Shown for a component that is in the sidebar but not built yet. */
export function ComponentPlaceholderPage() {
  const { pathname } = useLocation()
  const item = findNavItem(pathname)

  if (!item) return <NotFoundPage />

  return (
    <>
      <PageHeader title={item.label} />
      <p className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
        Not built yet.
      </p>
    </>
  )
}
