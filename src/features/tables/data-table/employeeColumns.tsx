import { HiStar } from 'react-icons/hi2'
import type { DataTableColumn } from '@/components/table/data-table'
import { Badge } from '@/components/ui/badge'
import type { CsvColumn } from '@/lib/table/csv'
import { statuses, type Employee, type EmployeeStatus } from './data/employees'

const statusColor: Record<EmployeeStatus, 'green' | 'amber' | 'slate' | 'blue'> = { active: 'green', 'on-leave': 'amber', inactive: 'slate', invited: 'blue' }
export const statusLabel = (status: string) => statuses.find((s) => s.value === status)?.label ?? status
const salary = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 })
const date = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

export const employeeColumns: DataTableColumn<Employee>[] = [
  {
    id: 'name',
    header: 'Name',
    sortable: true,
    width: 240,
    minWidth: 160,
    hideable: false,
    mobile: 'title',
    cell: (e) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
          {initials(e.name)}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium text-slate-900">{e.name}</span>
          <span className="block truncate text-xs text-slate-500">{e.id}</span>
        </span>
      </span>
    ),
  },
  { id: 'role', header: 'Role', sortable: true, width: 200, mobile: 'subtitle', cell: (e) => e.role },
  { id: 'email', header: 'Email', width: 260, cell: (e) => <a href={`mailto:${e.email}`} className="text-blue-700 hover:underline">{e.email}</a> },
  { id: 'department', header: 'Department', sortable: true, width: 150, cell: (e) => e.department },
  { id: 'location', header: 'Location', sortable: true, width: 140, cell: (e) => e.location },
  {
    id: 'status',
    header: 'Status',
    sortable: true,
    width: 130,
    cell: (e) => (
      <Badge color={statusColor[e.status]} dot size="sm">
        {statusLabel(e.status)}
      </Badge>
    ),
  },
  { id: 'salary', header: 'Salary (CTC)', sortable: true, width: 140, align: 'right', cell: (e) => <span className="tabular-nums">{salary.format(e.salary)}</span> },
  { id: 'joinedAt', header: 'Joined', sortable: true, width: 140, cell: (e) => <time dateTime={e.joinedAt}>{date.format(new Date(e.joinedAt))}</time> },
  {
    id: 'rating',
    header: 'Rating',
    sortable: true,
    width: 120,
    cell: (e) => (
      <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${e.rating} out of 5`}>
        {Array.from({ length: 5 }, (_, i) => (
          <HiStar key={i} aria-hidden="true" className={i < e.rating ? 'size-3.5 text-amber-400' : 'size-3.5 text-slate-200'} />
        ))}
      </span>
    ),
  },
]

export const employeeCsv: CsvColumn<Employee>[] = [
  { header: 'ID', value: (e) => e.id },
  { header: 'Name', value: (e) => e.name },
  { header: 'Email', value: (e) => e.email },
  { header: 'Role', value: (e) => e.role },
  { header: 'Department', value: (e) => e.department },
  { header: 'Location', value: (e) => e.location },
  { header: 'Status', value: (e) => statusLabel(e.status) },
  { header: 'Salary (INR)', value: (e) => e.salary },
  { header: 'Joined', value: (e) => e.joinedAt },
  { header: 'Rating', value: (e) => e.rating },
]
