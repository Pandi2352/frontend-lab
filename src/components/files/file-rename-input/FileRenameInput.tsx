/*
  Rename a file inline. The extension is kept (shown after the box) so the type can't break.
  Usage:
    <FileRenameInput name={item.name} onRename={(next) => rename(item.id, next)} onCancel={() => setEditing(false)} />
    <FileRenameInput name="resume.pdf" existingNames={otherNames} maxLength={60} />
  - Enter saves, Escape cancels, focus starts with the name selected.
  - Checks: not empty, no / \ : * ? " < > |, max length, not the same as another file.
*/
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { HiCheck, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { extensionOf } from '@/lib/files'

export type FileRenameInputProps = {
  name: string
  onRename: (name: string) => void
  onCancel?: () => void
  /** Other files' names, to stop duplicates (case-insensitive). */
  existingNames?: string[]
  /** Without extension. Default 80. */
  maxLength?: number
  /** Let the user change the extension too. Default false. */
  editExtension?: boolean
  className?: string
}

const badChars = /[/\\:*?"<>|]/

export function FileRenameInput({ name, onRename, onCancel, existingNames = [], maxLength = 80, editExtension = false, className }: FileRenameInputProps) {
  const id = useId()
  const ext = extensionOf(name)
  const locked = !editExtension && ext
  const [value, setValue] = useState(locked ? name.slice(0, -(ext.length + 1)) : name)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const full = (base: string) => (locked ? `${base.trim()}.${ext}` : base.trim())
  const check = (base: string) => {
    const trimmed = base.trim()
    if (!trimmed) return 'Enter a name'
    if (badChars.test(trimmed)) return 'Don’t use / \\ : * ? " < > |'
    if (trimmed.length > maxLength) return `Use at most ${maxLength} characters`
    if (existingNames.some((other) => other.toLowerCase() === full(base).toLowerCase() && other !== name)) return 'Another file has this name'
    return ''
  }

  const save = () => {
    const problem = check(value)
    if (problem) {
      setError(problem)
      return
    }
    onRename(full(value))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      save()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCancel?.()
    }
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center gap-1">
        <label htmlFor={id} className="sr-only">
          New name for {name}
        </label>
        <div className={cn('flex h-8 min-w-0 flex-1 items-center rounded-md border bg-white text-sm', error ? 'border-red-600' : 'border-slate-300 focus-within:border-blue-600')}>
          <input
            ref={inputRef}
            id={id}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError(check(e.target.value))
            }}
            onKeyDown={onKeyDown}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            maxLength={maxLength + 20}
            className="h-full min-w-0 flex-1 rounded-md bg-transparent px-2 outline-none"
          />
          {locked && <span className="pr-2 text-slate-500">.{ext}</span>}
        </div>
        <button type="button" aria-label="Save name" onClick={save} className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-green-700 hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-blue-600">
          <HiCheck aria-hidden="true" className="size-4" />
        </button>
        {onCancel && (
          <button type="button" aria-label="Cancel renaming" onClick={onCancel} className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600">
            <HiXMark aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-[13px] text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
