/*
  Pick a new file to replace the current one. The new file is checked with the same rules first;
  the old file stays if the new one is not valid.
  Usage:
    <FileReplaceButton fileName={file.name} accept={['.pdf']} maxSize={5 * MB} onReplace={setFile} onReject={setErrors} />
  - The same file can be picked again (the input is reset each time).
*/
import { useRef, useState } from 'react'
import { HiArrowPathRoundedSquare } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { checkFiles, type FileRules } from '@/lib/files'

export type FileReplaceButtonProps = FileRules & {
  onReplace: (file: File) => void
  /** Reasons the picked file was not accepted. Shown below the button too unless `hideErrors`. */
  onReject?: (reasons: string[]) => void
  /** Current file name (for the accessible label). */
  fileName?: string
  variant?: 'icon' | 'text'
  size?: 'sm' | 'md'
  hideErrors?: boolean
  disabled?: boolean
  className?: string
}

export function FileReplaceButton({ onReplace, onReject, fileName, variant = 'text', size = 'sm', hideErrors = false, disabled = false, className, ...rules }: FileReplaceButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [checking, setChecking] = useState(false)
  const label = fileName ? `Replace ${fileName}` : 'Replace file'

  const pick = async (files: FileList | null) => {
    const file = files?.[0]
    if (inputRef.current) inputRef.current.value = ''
    if (!file) return
    setChecking(true)
    const { accepted, rejected } = await checkFiles([file], { ...rules, maxFiles: undefined })
    setChecking(false)
    if (accepted[0]) {
      setErrors([])
      onReplace(accepted[0])
    } else {
      const reasons = rejected[0]?.reasons ?? ['This file is not allowed']
      setErrors(reasons)
      onReject?.(reasons)
    }
  }

  return (
    <span className={cn('inline-flex flex-col gap-1', className)}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || checking}
        aria-label={variant === 'icon' ? label : undefined}
        title={variant === 'icon' ? label : undefined}
        className={cn(
          'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
          size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-sm',
          variant === 'icon' ? (size === 'sm' ? 'w-8' : 'w-9') : 'px-2.5',
        )}
      >
        <HiArrowPathRoundedSquare aria-hidden="true" className="size-4" />
        {variant === 'text' && (checking ? 'Checking…' : 'Replace')}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={rules.accept?.join(',')}
        onChange={(e) => void pick(e.target.files)}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
      />
      {!hideErrors && errors.length > 0 && (
        <span role="alert" className="text-[13px] text-red-600">
          Not replaced: {errors.join(', ')}
        </span>
      )}
    </span>
  )
}
