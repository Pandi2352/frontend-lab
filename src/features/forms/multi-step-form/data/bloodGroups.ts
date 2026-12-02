import type { SelectOption } from '@/components/form/select'

export const bloodGroupOptions: SelectOption[] = [
  { value: 'A+', label: 'A+', description: 'A positive' },
  { value: 'A-', label: 'A−', description: 'A negative' },
  { value: 'B+', label: 'B+', description: 'B positive' },
  { value: 'B-', label: 'B−', description: 'B negative' },
  { value: 'AB+', label: 'AB+', description: 'AB positive · universal recipient' },
  { value: 'AB-', label: 'AB−', description: 'AB negative' },
  { value: 'O+', label: 'O+', description: 'O positive' },
  { value: 'O-', label: 'O−', description: 'O negative · universal donor' },
  { value: 'unknown', label: "I don't know" },
]
