/*
  Picks the right preview for any file: image, PDF or document.
  Usage:
    <FilePreview file={file} />
    <FilePreview file={file} height={360} />
    <FilePreview src={storedUrl} name="offer-letter.pdf" />   // a stored file (images / PDFs)
*/
import { kindOf } from '@/lib/files'
import { ImagePreview } from '@/components/files/image-preview'
import { PDFPreview } from '@/components/files/pdf-preview'
import { DocumentPreview } from '@/components/files/document-preview'

export type FilePreviewProps = {
  file?: File | null
  src?: string
  /** Needed with `src` to know the type. */
  name?: string
  height?: number
  className?: string
}

export function FilePreview({ file, src, name, height, className }: FilePreviewProps) {
  const kind = kindOf(file ?? { name: name ?? '' })
  if (kind === 'image') return <ImagePreview file={file} src={src} height={height} className={className} />
  if (kind === 'pdf') return <PDFPreview file={file} src={src} title={name} height={height} className={className} />
  if (file) return <DocumentPreview file={file} height={height} className={className} />
  return <p className="text-sm text-slate-500">No preview for this file.</p>
}
