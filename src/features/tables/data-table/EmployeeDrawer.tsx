import { HiEnvelope, HiTrash } from 'react-icons/hi2'
import { Drawer } from '@/components/ui/drawer'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/toast'
import { useQuery } from '@/lib/query/useQuery'
import { fetchEmployee, statuses, type Employee, type EmployeeStatus } from './data/employees'
import { statusLabel } from './employeeColumns'

const salary = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long' })
const statusColor: Record<EmployeeStatus, 'green' | 'amber' | 'slate' | 'blue'> = { active: 'green', 'on-leave': 'amber', inactive: 'slate', invited: 'blue' }

/** Details of one employee in a right-side drawer (bottom sheet on phones). Opened from the URL (?employee=EMP-1001). */
export function EmployeeDrawer({
  employeeId,
  onClose,
  onChangeStatus,
  onDelete,
}: {
  employeeId: string
  onClose: () => void
  onChangeStatus: (id: string, status: EmployeeStatus) => void
  onDelete: (employee: Employee) => void
}) {
  const { data, error, isLoading } = useQuery({
    key: `employees/detail:${employeeId}`,
    queryFn: (signal) => fetchEmployee(employeeId, signal),
    enabled: Boolean(employeeId),
    keepPreviousData: false,
  })
  const employee = data?.id === employeeId ? data : undefined

  return (
    <Drawer
      open={Boolean(employeeId)}
      onOpenChange={(open) => !open && onClose()}
      title={employee?.name ?? (error ? 'Employee not found' : 'Loading…')}
      description={employee ? `${employee.role} · ${employee.id}` : undefined}
      side="right"
      size="md"
      footer={
        employee && (
          <>
            <button
              type="button"
              onClick={() => onDelete(employee)}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700 hover:bg-red-50 sm:mr-auto"
            >
              <HiTrash aria-hidden="true" className="size-4" />
              Delete
            </button>
            <DropdownMenu
              triggerLabel="Change status"
              placement="top"
              items={statuses.filter((s) => s.value !== employee.status).map((s) => ({ id: s.value, label: s.label, onSelect: () => onChangeStatus(employee.id, s.value) }))}
            />
            <a
              href={`mailto:${employee.email}`}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <HiEnvelope aria-hidden="true" className="size-4" />
              Email
            </a>
          </>
        )
      }
    >
      {isLoading && !employee ? (
        <div aria-hidden="true" className="space-y-3">
          {[60, 40, 80, 70, 50].map((w) => (
            <span key={w} className="block h-4 rounded bg-slate-200 motion-safe:animate-pulse" style={{ width: `${w}%` }} />
          ))}
        </div>
      ) : error && !employee ? (
        <p role="alert" className="text-sm text-slate-600">
          {error instanceof Error ? error.message : 'Could not load this employee.'}
        </p>
      ) : (
        employee && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Badge color={statusColor[employee.status]} dot>
                {statusLabel(employee.status)}
              </Badge>
              <span className="text-sm text-slate-500">Joined {date.format(new Date(employee.joinedAt))}</span>
            </div>
            <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
              <dt className="text-slate-500">Email</dt>
              <dd className="flex min-w-0 items-center gap-2">
                <span className="truncate text-slate-900">{employee.email}</span>
                <button
                  type="button"
                  onClick={() => void navigator.clipboard?.writeText(employee.email).then(() => toast.success('Email copied', { id: 'copy-email', description: employee.email }))}
                  className="shrink-0 cursor-pointer text-[13px] font-medium text-blue-700 hover:underline"
                >
                  Copy
                </button>
              </dd>
              <dt className="text-slate-500">Department</dt>
              <dd className="text-slate-900">{employee.department}</dd>
              <dt className="text-slate-500">Role</dt>
              <dd className="text-slate-900">{employee.role}</dd>
              <dt className="text-slate-500">Location</dt>
              <dd className="text-slate-900">{employee.location}</dd>
              <dt className="text-slate-500">Salary (CTC)</dt>
              <dd className="text-slate-900 tabular-nums">{salary.format(employee.salary)} / year</dd>
              <dt className="text-slate-500">Rating</dt>
              <dd className="text-slate-900">{employee.rating} / 5</dd>
            </dl>
          </div>
        )
      )}
    </Drawer>
  )
}
