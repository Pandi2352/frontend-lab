/*
  Mock employees API (in memory). Behaves like a real server:
  - search, filters, sorting and paging happen "on the server"; only one page comes back
  - facet counts for the filter menus
  - 250–650 ms delay that can be aborted (AbortSignal)
  - search text containing "error" returns a 500 (to see the error state)
  - delete / status changes persist until reload
*/

export type EmployeeStatus = 'active' | 'on-leave' | 'inactive' | 'invited'

export type Employee = {
  id: string
  name: string
  email: string
  department: string
  role: string
  location: string
  status: EmployeeStatus
  salary: number
  joinedAt: string // YYYY-MM-DD
  rating: number // 1–5
}

export type SortKey = 'name' | 'department' | 'role' | 'location' | 'status' | 'salary' | 'joinedAt' | 'rating'

export type EmployeeQuery = {
  search: string
  departments: string[]
  statuses: string[]
  locations: string[]
  sort: SortKey | ''
  direction: 'asc' | 'desc'
  page: number
  pageSize: number
}

export type EmployeePage = {
  items: Employee[]
  total: number
  /** All employees (no filters), to tell "no data" from "no results". */
  grandTotal: number
  facets: { departments: Record<string, number>; statuses: Record<string, number>; locations: Record<string, number> }
}

export const departments = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Finance', 'People', 'Support', 'Operations']
export const statuses: { value: EmployeeStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'on-leave', label: 'On leave' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'invited', label: 'Invited' },
]
export const locations = ['Bengaluru', 'Chennai', 'Hyderabad', 'Pune', 'Mumbai', 'Delhi', 'Remote', 'London', 'Singapore']

const roles: Record<string, string[]> = {
  Engineering: ['Frontend Engineer', 'Backend Engineer', 'Full-stack Engineer', 'QA Engineer', 'DevOps Engineer', 'Engineering Manager'],
  Design: ['Product Designer', 'UX Researcher', 'Visual Designer'],
  Product: ['Product Manager', 'Product Owner', 'Business Analyst'],
  Marketing: ['Content Writer', 'SEO Specialist', 'Marketing Manager'],
  Sales: ['Account Executive', 'Sales Manager', 'Sales Development Rep'],
  Finance: ['Accountant', 'Financial Analyst', 'Finance Manager'],
  People: ['HR Generalist', 'Recruiter', 'People Partner'],
  Support: ['Support Engineer', 'Customer Success Manager'],
  Operations: ['Operations Analyst', 'Office Manager', 'IT Administrator'],
}
const firstNames = ['Aarav', 'Priya', 'Karthik', 'Divya', 'Rahul', 'Ananya', 'Vikram', 'Meera', 'Arjun', 'Kavya', 'Siddharth', 'Lakshmi', 'Rohan', 'Sneha', 'Aditya', 'Nisha', 'Ravi', 'Deepa', 'Harish', 'Pooja', 'Emma', 'Liam', 'Olivia', 'Noah', 'Sofia', 'Wei', 'Mei', 'Omar', 'Fatima', 'Lucas']
const lastNames = ['Sharma', 'Iyer', 'Reddy', 'Nair', 'Patel', 'Gupta', 'Kumar', 'Menon', 'Rao', 'Singh', 'Pillai', 'Das', 'Joshi', 'Krishnan', 'Venkatesh', 'Smith', 'Brown', 'Chen', 'Tan', 'Khan', 'Garcia', 'Müller']

// Seeded random: the same 500 people every time.
function random(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = random(42)
const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)]

let employees: Employee[] = Array.from({ length: 500 }, (_, i) => {
  const first = pick(firstNames)
  const last = pick(lastNames)
  const department = pick(departments)
  const r = rand()
  const status: EmployeeStatus = r < 0.72 ? 'active' : r < 0.82 ? 'on-leave' : r < 0.93 ? 'inactive' : 'invited'
  const joined = new Date(2015 + Math.floor(rand() * 11), Math.floor(rand() * 12), 1 + Math.floor(rand() * 28))
  return {
    id: `EMP-${String(1001 + i)}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${i}@example.com`.toLowerCase().replace('ü', 'u'),
    department,
    role: pick(roles[department]),
    location: pick(locations),
    status,
    salary: Math.round((400_000 + rand() * 5_600_000) / 10_000) * 10_000,
    joinedAt: joined.toISOString().slice(0, 10),
    rating: 1 + Math.floor(rand() * 5),
  }
})

const delay = (signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 250 + Math.random() * 400)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

function matches(e: Employee, q: Omit<EmployeeQuery, 'page' | 'pageSize' | 'sort' | 'direction'>, skip?: 'departments' | 'statuses' | 'locations') {
  const text = q.search.trim().toLowerCase()
  if (text && !`${e.name} ${e.email} ${e.role} ${e.id}`.toLowerCase().includes(text)) return false
  if (skip !== 'departments' && q.departments.length && !q.departments.includes(e.department)) return false
  if (skip !== 'statuses' && q.statuses.length && !q.statuses.includes(e.status)) return false
  if (skip !== 'locations' && q.locations.length && !q.locations.includes(e.location)) return false
  return true
}

const count = (list: Employee[], field: 'department' | 'status' | 'location') =>
  list.reduce<Record<string, number>>((acc, e) => ({ ...acc, [e[field]]: (acc[e[field]] ?? 0) + 1 }), {})

function filterAndSort(q: EmployeeQuery) {
  const rows = employees.filter((e) => matches(e, q))
  if (q.sort) {
    const key = q.sort
    const dir = q.direction === 'desc' ? -1 : 1
    rows.sort((a, b) => {
      const x = a[key]
      const y = b[key]
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * dir || a.id.localeCompare(b.id)
    })
  }
  return rows
}

export async function fetchEmployees(q: EmployeeQuery, signal?: AbortSignal): Promise<EmployeePage> {
  await delay(signal)
  if (q.search.toLowerCase().includes('error')) throw new Error('The server could not load employees (500). Try again in a moment.')
  const rows = filterAndSort(q)
  const start = (q.page - 1) * q.pageSize
  return {
    items: rows.slice(start, start + q.pageSize),
    total: rows.length,
    grandTotal: employees.length,
    // Each facet counts with the other filters applied (like real faceted search).
    facets: {
      departments: count(employees.filter((e) => matches(e, q, 'departments')), 'department'),
      statuses: count(employees.filter((e) => matches(e, q, 'statuses')), 'status'),
      locations: count(employees.filter((e) => matches(e, q, 'locations')), 'location'),
    },
  }
}

/** One employee (details drawer, deep links). */
export async function fetchEmployee(id: string, signal?: AbortSignal) {
  await delay(signal)
  const employee = employees.find((e) => e.id === id)
  if (!employee) throw new Error(`Employee ${id} was not found. It may have been deleted.`)
  return employee
}

/** Every matching employee (for "export all" and "select all matching"). */
export async function fetchAllEmployees(q: EmployeeQuery, signal?: AbortSignal) {
  await delay(signal)
  return filterAndSort(q)
}

export async function deleteEmployees(ids: string[]) {
  await delay()
  const set = new Set(ids)
  employees = employees.filter((e) => !set.has(e.id))
}

/** Changes the status; returns the previous status of each employee (for Undo). */
export async function updateEmployeeStatus(ids: string[], status: EmployeeStatus) {
  await delay()
  const set = new Set(ids)
  const previous: Record<string, EmployeeStatus> = {}
  employees = employees.map((e) => {
    if (!set.has(e.id)) return e
    previous[e.id] = e.status
    return { ...e, status }
  })
  return previous
}

/** Puts statuses back (Undo). */
export async function restoreEmployeeStatus(previous: Record<string, EmployeeStatus>) {
  await delay()
  employees = employees.map((e) => (previous[e.id] ? { ...e, status: previous[e.id] } : e))
}
