import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description?: ReactNode
}

/** Title + short description at the top of every page. */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="mb-8 space-y-2">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
      {description && <p className="text-base text-slate-600">{description}</p>}
    </header>
  )
}
