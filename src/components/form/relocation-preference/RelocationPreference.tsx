/*
  Where someone is willing to move, and whether they need help moving. Show it after "Willing to relocate".
  Usage:
    <RelocationPreference scope={scope} onScopeChange={setScope} needsAssistance={help} onNeedsAssistanceChange={setHelp} />
*/
import { useId, type ReactNode, type Ref } from 'react'
import { HiCheck } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type RelocationScope = 'state' | 'country' | 'anywhere'

export type RelocationPreferenceProps = {
  scope: RelocationScope | ''
  onScopeChange: (scope: RelocationScope) => void
  needsAssistance: boolean
  onNeedsAssistanceChange: (value: boolean) => void
  onBlur?: () => void
  error?: ReactNode
  ref?: Ref<HTMLInputElement>
  className?: string
}

const scopes: { value: RelocationScope; label: string; description: string }[] = [
  { value: 'state', label: 'Within my state', description: 'Nearby cities only' },
  { value: 'country', label: 'Anywhere in my country', description: 'Any city at home' },
  { value: 'anywhere', label: 'Anywhere in the world', description: 'Including abroad' },
]

export function RelocationPreference({ scope, onScopeChange, needsAssistance, onNeedsAssistanceChange, onBlur, error, ref, className }: RelocationPreferenceProps) {
  const name = useId()
  return (
    <fieldset
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
      }}
      className={cn('flex flex-col gap-3', className)}
    >
      <legend className="mb-2 text-sm font-medium text-slate-800">
        Relocate where?
        <span aria-hidden="true" className="ml-0.5 text-red-600">
          *
        </span>
      </legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {scopes.map((option, index) => (
          <label
            key={option.value}
            className={cn(
              'flex cursor-pointer flex-col rounded-lg border p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600',
              scope === option.value ? 'border-blue-600 bg-blue-50/60' : error ? 'border-red-600' : 'border-slate-300 hover:bg-slate-50',
            )}
          >
            <input ref={index === 0 ? ref : undefined} type="radio" name={name} value={option.value} checked={scope === option.value} onChange={() => onScopeChange(option.value)} className="sr-only" />
            <span className="text-sm font-medium text-slate-900">{option.label}</span>
            <span className="text-xs text-slate-500">{option.description}</span>
          </label>
        ))}
      </div>
      {error && error !== true && <p className="text-[13px] text-red-600">{error}</p>}
      <label className="inline-flex w-fit cursor-pointer items-center gap-2.5 text-sm text-slate-800">
        <span className="relative inline-flex">
          <input
            type="checkbox"
            checked={needsAssistance}
            onChange={(event) => onNeedsAssistanceChange(event.target.checked)}
            className="peer size-[18px] cursor-pointer appearance-none rounded border border-slate-400 bg-white checked:border-blue-600 checked:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          />
          <HiCheck aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block" />
        </span>
        I would need relocation assistance (travel, housing)
      </label>
    </fieldset>
  )
}
