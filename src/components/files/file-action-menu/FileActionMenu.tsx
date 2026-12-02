/*
  "⋮" menu with the usual file actions. Only actions with a handler are shown.
  Usage:
    <FileActionMenu
      fileName={item.name}
      onPreview={togglePreview}
      onDownload={download}
      onRename={() => setRenaming(true)}
      onReplace={replace}                // gets the picked File
      replaceAccept={['.pdf']}
      link={item.url}                    // adds "Copy link"
      onRemove={remove}
    />
*/
import { useState } from 'react'
import { HiArrowDownTray, HiArrowPathRoundedSquare, HiEllipsisVertical, HiEye, HiLink, HiPencil, HiTrash } from 'react-icons/hi2'
import { DropdownMenu, type DropdownMenuItem } from '@/components/ui/dropdown-menu'

export type FileActionMenuProps = {
  fileName: string
  onPreview?: () => void
  /** Text for the preview item, e.g. "Hide preview". */
  previewLabel?: string
  onDownload?: () => void
  onRename?: () => void
  onReplace?: (file: File) => void
  replaceAccept?: string[]
  /** Stored file link: adds "Copy link". */
  link?: string
  onRemove?: () => void
  /** Extra items at the end. */
  extraItems?: DropdownMenuItem[]
  disabled?: boolean
  className?: string
}

export function FileActionMenu({ fileName, onPreview, previewLabel = 'Preview', onDownload, onRename, onReplace, replaceAccept, link, onRemove, extraItems = [], disabled, className }: FileActionMenuProps) {
  // The hidden file input, kept in state (not a ref) because the menu items call it.
  const [input, setInput] = useState<HTMLInputElement | null>(null)
  const [copied, setCopied] = useState(false)

  const openPicker = () => input?.click()
  const copyLink = () =>
    void navigator.clipboard?.writeText(link ?? '').then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })

  // Only the actions that have a handler.
  const items: DropdownMenuItem[] = [
    ...(onPreview ? [{ id: 'preview', label: previewLabel, icon: <HiEye />, onSelect: onPreview }] : []),
    ...(onDownload ? [{ id: 'download', label: 'Download', icon: <HiArrowDownTray />, onSelect: onDownload }] : []),
    ...(link ? [{ id: 'copy', label: 'Copy link', icon: <HiLink />, onSelect: copyLink }] : []),
    ...(onRename ? [{ id: 'rename', label: 'Rename', icon: <HiPencil />, onSelect: onRename }] : []),
    ...(onReplace ? [{ id: 'replace', label: 'Replace…', icon: <HiArrowPathRoundedSquare />, onSelect: openPicker }] : []),
    ...extraItems,
    ...(onRemove ? [{ type: 'separator' as const }, { id: 'remove', label: 'Remove', icon: <HiTrash />, danger: true, onSelect: onRemove }] : []),
  ]

  return (
    <span className={className}>
      <DropdownMenu items={items} triggerIcon={<HiEllipsisVertical />} triggerAriaLabel={`Actions for ${fileName}`} triggerVariant="ghost" size="sm" disabled={disabled || !items.length} />
      {onReplace && (
        <input
          ref={setInput}
          type="file"
          accept={replaceAccept?.join(',')}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) onReplace(file)
          }}
        />
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Link copied' : ''}
      </span>
    </span>
  )
}
