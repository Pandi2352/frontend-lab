/*
  Read-only list of employment documents: which are uploaded, file name and size, View.
  Usage:
    <EmploymentDocumentList documents={[
      { label: 'Experience certificate', file: cert, required: true },
      { label: 'Offer letter', file: offer },
    ]} />
*/
import { HiCheckCircle, HiEye, HiMinusCircle, HiExclamationCircle } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type EmploymentDocument = { label: string; file: File | null; required?: boolean }

export type EmploymentDocumentListProps = {
  documents: EmploymentDocument[]
  className?: string
}

const formatBytes = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`

function viewFile(file: File) {
  const url = URL.createObjectURL(file)
  window.open(url, '_blank', 'noopener,noreferrer')
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function EmploymentDocumentList({ documents, className }: EmploymentDocumentListProps) {
  const uploaded = documents.filter((doc) => doc.file).length
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="text-xs text-slate-500">
        {uploaded} of {documents.length} uploaded
      </p>
      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {documents.map((doc) => (
          <li key={doc.label} className="flex items-center gap-3 px-3 py-2.5">
            {doc.file ? (
              <HiCheckCircle aria-hidden="true" className="size-5 shrink-0 text-green-600" />
            ) : doc.required ? (
              <HiExclamationCircle aria-hidden="true" className="size-5 shrink-0 text-red-600" />
            ) : (
              <HiMinusCircle aria-hidden="true" className="size-5 shrink-0 text-slate-300" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-800">{doc.label}</p>
              <p className="truncate text-xs text-slate-500">
                {doc.file ? `${doc.file.name} · ${formatBytes(doc.file.size)}` : doc.required ? 'Missing (required)' : 'Not uploaded'}
              </p>
            </div>
            {doc.file && (
              <button
                type="button"
                onClick={() => viewFile(doc.file as File)}
                aria-label={`View ${doc.label}`}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <HiEye aria-hidden="true" className="size-4" /> View
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
