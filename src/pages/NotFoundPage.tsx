import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <Link to="/" className="text-sm font-semibold text-blue-700 hover:underline">
        Go home
      </Link>
    </>
  )
}
