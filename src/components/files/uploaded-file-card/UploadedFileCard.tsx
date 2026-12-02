/*
  One file with everything: thumbnail, name, size, type, status, progress and actions.
  Usage:
    <UploadedFileCard
      item={item}                          // UploadItem from useUploadQueue
      onRemove={() => queue.remove(item.id)}
      onRetry={() => queue.retry(item.id)} onCancel={…} onPause={…} onResume={…}
      onRename={(name) => …} onReplace={(file) => …} replaceAccept={['.pdf']}
      existingNames={otherNames}
    />
  - Preview opens inside the card (image, PDF, text).
  - Details (metadata, checksum, link expiry) in the menu.
  - Uploaded files ask before removing.
*/
import { useState } from 'react'
import { HiInformationCircle, HiPause, HiPlay } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { downloadFile, type UploadItem } from '@/lib/files'
import { FileThumbnail } from '@/components/files/file-thumbnail'
import { FileNameDisplay } from '@/components/files/file-name-display'
import { FileSizeDisplay } from '@/components/files/file-size-display'
import { FileTypeBadge } from '@/components/files/file-type-badge'
import { UploadStatus } from '@/components/files/upload-status'
import { UploadProgressBar } from '@/components/files/upload-progress-bar'
import { UploadProgress } from '@/components/files/upload-progress'
import { UploadError } from '@/components/files/upload-error'
import { UploadCancelButton } from '@/components/files/upload-cancel-button'
import { FileActionMenu } from '@/components/files/file-action-menu'
import { FileRenameInput } from '@/components/files/file-rename-input'
import { FilePreview } from '@/components/files/file-preview'
import { FileDetails } from '@/components/files/file-details'
import { FileRemoveButton } from '@/components/files/file-remove-button'

export type UploadedFileCardProps = {
  item: UploadItem
  onRemove?: () => void
  onRetry?: () => void
  onCancel?: () => void
  onPause?: () => void
  onResume?: () => void
  onRename?: (name: string) => void
  onReplace?: (file: File) => void
  replaceAccept?: string[]
  /** Other names (for rename duplicates). */
  existingNames?: string[]
  /** Allow preview. Default true. */
  previewable?: boolean
  /** Ask before removing an uploaded file. Default true. */
  confirmRemove?: boolean
  className?: string
}

const iconButton =
  'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600'

export function UploadedFileCard({
  item,
  onRemove,
  onRetry,
  onCancel,
  onPause,
  onResume,
  onRename,
  onReplace,
  replaceAccept,
  existingNames,
  previewable = true,
  confirmRemove = true,
  className,
}: UploadedFileCardProps) {
  const [panel, setPanel] = useState<'none' | 'preview' | 'details'>('none')
  const [renaming, setRenaming] = useState(false)
  const running = item.status === 'uploading' || item.status === 'scanning' || item.status === 'queued'
  const failed = item.status === 'error' || item.status === 'canceled'

  return (
    <div className={cn('rounded-lg border bg-white', failed ? 'border-red-200' : 'border-slate-200', className)}>
      <div className="flex items-center gap-3 p-2.5">
        <FileThumbnail file={item.file} size="md" onClick={previewable && !running ? () => setPanel(panel === 'preview' ? 'none' : 'preview') : undefined} />

        <div className="min-w-0 flex-1">
          {renaming && onRename ? (
            <FileRenameInput
              name={item.name}
              existingNames={existingNames}
              onRename={(name) => {
                onRename(name)
                setRenaming(false)
              }}
              onCancel={() => setRenaming(false)}
            />
          ) : (
            <div className="flex items-center gap-2">
              <FileNameDisplay name={item.name} maxLength={36} tone={failed ? 'muted' : 'default'} />
              <FileTypeBadge file={item.file} size="sm" />
            </div>
          )}
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <FileSizeDisplay bytes={item.file.size} original={item.originalSize} size="xs" />
            <UploadStatus status={item.status} />
          </div>
          {(running || item.status === 'paused') && (
            <>
              <UploadProgressBar progress={item.progress} status={item.status} fileName={item.name} size="xs" className="mt-1.5" />
              {item.status === 'uploading' && <UploadProgress progress={item.progress} total={item.file.size} speed={item.speed} fileName={item.name} className="mt-0.5" />}
            </>
          )}
        </div>

        <div className="flex items-center gap-0.5">
          {item.status === 'uploading' && onPause && (
            <button type="button" aria-label={`Pause ${item.name}`} title="Pause" onClick={onPause} className={iconButton}>
              <HiPause aria-hidden="true" className="size-4" />
            </button>
          )}
          {item.status === 'paused' && onResume && (
            <button type="button" aria-label={`Resume ${item.name}`} title="Resume" onClick={onResume} className={iconButton}>
              <HiPlay aria-hidden="true" className="size-4" />
            </button>
          )}
          {(running || item.status === 'paused') && onCancel && <UploadCancelButton fileName={item.name} progress={item.progress} confirmAbove={60} onCancel={onCancel} />}
          {!running && item.status !== 'paused' && (
            <>
              <FileActionMenu
                fileName={item.name}
                onPreview={previewable ? () => setPanel(panel === 'preview' ? 'none' : 'preview') : undefined}
                previewLabel={panel === 'preview' ? 'Hide preview' : 'Preview'}
                onDownload={() => void downloadFile(item.file, item.name)}
                onRename={onRename ? () => setRenaming(true) : undefined}
                onReplace={onReplace}
                replaceAccept={replaceAccept}
                link={item.url}
                extraItems={[{ id: 'details', label: panel === 'details' ? 'Hide details' : 'Details', icon: <HiInformationCircle />, onSelect: () => setPanel(panel === 'details' ? 'none' : 'details') }]}
              />
              {onRemove && (
                <FileRemoveButton fileName={item.name} onRemove={onRemove} confirm={confirmRemove && item.status === 'success'} confirmMessage="It is already uploaded. Removing deletes it from your application." />
              )}
            </>
          )}
        </div>
      </div>

      {failed && (
        <UploadError message={item.error ?? 'Upload canceled'} onRetry={onRetry} onRemove={onRemove} variant="inline" className="border-t border-red-100 px-3 py-2" />
      )}
      {panel === 'preview' && (
        <div className="border-t border-slate-200 p-2.5">
          <FilePreview file={item.file} height={300} />
        </div>
      )}
      {panel === 'details' && (
        <div className="border-t border-slate-200 p-3">
          <FileDetails file={item.file} storedUrl={item.url} expiresAt={item.expiresAt} layout="grid" />
        </div>
      )}
    </div>
  )
}
