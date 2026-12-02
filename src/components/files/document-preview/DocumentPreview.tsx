/*
  Preview for non-image, non-PDF documents.
  Usage:
    <DocumentPreview file={file} />            // .txt / .md / .csv: first part of the text
    <DocumentPreview file={docx} />            // Word / others: a card explaining there is no preview + Download
  - Text is shown as plain text (never as HTML), with line count and "showing first N characters".
  - CSV is shown as a small table (first 20 rows).
*/
import { useEffect, useState } from 'react'
import { HiArrowDownTray } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { downloadFile, extensionOf, formatBytes, kindOf } from '@/lib/files'
import { FileIcon } from '@/components/files/file-icon'

export type DocumentPreviewProps = {
  file: File
  /** Characters of text to show. Default 4000. */
  maxChars?: number
  /** Box height in px. Default 280. */
  height?: number
  className?: string
}

export function DocumentPreview({ file, maxChars = 4000, height = 280, className }: DocumentPreviewProps) {
  const ext = extensionOf(file.name)
  const readable = kindOf(file) === 'text' || ext === 'csv' || ext === 'json'
  const [text, setText] = useState<{ file?: File; value?: string; error?: boolean }>({})

  useEffect(() => {
    if (!readable) return
    let alive = true
    file
      .slice(0, maxChars)
      .text()
      .then((value) => alive && setText({ file, value }))
      .catch(() => alive && setText({ file, error: true }))
    return () => {
      alive = false
    }
  }, [file, maxChars, readable])

  if (!readable) {
    return (
      <div className={cn('flex items-center gap-4 rounded-lg border border-slate-200 p-4', className)}>
        <FileIcon file={file} variant="tile" size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-800">{file.name}</p>
          <p className="text-[13px] text-slate-500">
            {ext.toUpperCase() || 'File'} · {formatBytes(file.size)} · No preview for this type
          </p>
        </div>
        <button
          type="button"
          onClick={() => void downloadFile(file, file.name)}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <HiArrowDownTray aria-hidden="true" className="size-4" />
          Download
        </button>
      </div>
    )
  }

  const current = text.file === file ? text : {}
  const value = current.value ?? ''
  const cut = file.size > maxChars
  const rows = ext === 'csv' ? value.split(/\r?\n/).filter(Boolean).slice(0, 20).map((line) => line.split(',')) : null

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-lg border border-slate-200', className)}>
      <div className="overflow-auto bg-slate-50 p-3" style={{ height }} tabIndex={0} aria-label={`Text of ${file.name}`}>
        {current.error ? (
          <p className="text-sm text-slate-600">This file can&apos;t be read.</p>
        ) : current.value == null ? (
          <span className="flex flex-col gap-2" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-3 rounded bg-slate-200 motion-safe:animate-pulse" />
            ))}
          </span>
        ) : rows ? (
          <table className="text-left text-xs text-slate-700">
            <tbody>
              {rows.map((cells, r) => (
                <tr key={r} className={r === 0 ? 'font-semibold' : undefined}>
                  {cells.map((cell, c) => (
                    <td key={c} className="border border-slate-200 bg-white px-2 py-1 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <pre className="font-mono text-xs leading-5 whitespace-pre-wrap text-slate-700">{value}</pre>
        )}
      </div>
      <p className="border-t border-slate-200 px-3 py-2 text-xs text-slate-500">
        {value.split('\n').length} lines{cut && ` · showing the first ${maxChars.toLocaleString()} characters`} · {formatBytes(file.size)}
      </p>
    </div>
  )
}
