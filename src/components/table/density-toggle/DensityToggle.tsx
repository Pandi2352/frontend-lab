/*
  Row density switch: compact / comfortable / spacious.
  Usage: <DensityToggle value={density} onChange={setDensity} />
  - Native radio buttons (arrow keys move between options), icon-only with labels for screen readers and a tooltip.
*/
import { useId } from 'react'
import { HiBars2, HiBars3, HiBars4 } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import type { TableDensity } from '@/components/table/data-table'

const options: { value: TableDensity; label: string; Icon: typeof HiBars3 }[] = [
  { value: 'compact', label: 'Compact rows', Icon: HiBars4 },
  { value: 'comfortable', label: 'Comfortable rows', Icon: HiBars3 },
  { value: 'spacious', label: 'Spacious rows', Icon: HiBars2 },
]

export function DensityToggle({ value, onChange, className }: { value: TableDensity; onChange: (value: TableDensity) => void; className?: string }) {
  const name = useId()
  return (
    <fieldset className={cn('inline-flex h-9 rounded-md border border-slate-300 bg-white p-0.5', className)}>
      <legend className="sr-only">Row density</legend>
      {options.map(({ value: option, label, Icon }) => (
        <label
          key={option}
          title={label}
          className={cn(
            'inline-flex w-8 cursor-pointer items-center justify-center rounded text-slate-500 has-focus-visible:outline-2 has-focus-visible:outline-blue-600',
            value === option ? 'bg-slate-100 text-slate-900' : 'hover:text-slate-800',
          )}
        >
          <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} className="sr-only" />
          <Icon aria-hidden="true" className="size-4" />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  )
}
