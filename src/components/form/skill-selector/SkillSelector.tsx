/*
  Pick one skill from a grouped list, or type a new one. Searchable.
  Usage:
    <SkillSelector value={text} onChange={setText} />
*/
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiCheck, HiChevronDown, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { scrollbarThin } from '@/lib/styles'

export type SkillSelectorOption = string | { label: string; description?: string; group?: string }

export type SkillSelectorProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** Suggestions: strings or { label, description, group }. Default: built-in list. */
  options?: SkillSelectorOption[]
  value?: string
  defaultValue?: string
  onChange?: (text: string) => void
  onBlur?: () => void
  /** Only values from the list. Typed text that doesn't match is cleared on blur. */
  strict?: boolean
  /** Most suggestions shown. Default 50. */
  maxResults?: number
  placeholder?: string
  emptyText?: string
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  maxLength?: number
  ref?: Ref<HTMLInputElement>
  className?: string
}

type Item = { label: string; description?: string; group?: string }

const defaultSkills: SkillSelectorOption[] = [
  { label: 'JavaScript', group: 'Programming languages' },
  { label: 'TypeScript', group: 'Programming languages' },
  { label: 'Python', group: 'Programming languages' },
  { label: 'Java', group: 'Programming languages' },
  { label: 'C', group: 'Programming languages' },
  { label: 'C++', group: 'Programming languages' },
  { label: 'C#', group: 'Programming languages' },
  { label: 'Go', group: 'Programming languages' },
  { label: 'Rust', group: 'Programming languages' },
  { label: 'Kotlin', group: 'Programming languages' },
  { label: 'Swift', group: 'Programming languages' },
  { label: 'PHP', group: 'Programming languages' },
  { label: 'Ruby', group: 'Programming languages' },
  { label: 'Dart', group: 'Programming languages' },
  { label: 'SQL', group: 'Programming languages' },
  { label: 'React', group: 'Frontend' },
  { label: 'Next.js', group: 'Frontend' },
  { label: 'Angular', group: 'Frontend' },
  { label: 'Vue.js', group: 'Frontend' },
  { label: 'Svelte', group: 'Frontend' },
  { label: 'Redux', group: 'Frontend' },
  { label: 'Tailwind CSS', group: 'Frontend' },
  { label: 'HTML', group: 'Frontend' },
  { label: 'CSS', group: 'Frontend' },
  { label: 'Sass', group: 'Frontend' },
  { label: 'Node.js', group: 'Backend' },
  { label: 'Express', group: 'Backend' },
  { label: 'NestJS', group: 'Backend' },
  { label: 'Django', group: 'Backend' },
  { label: 'Flask', group: 'Backend' },
  { label: 'FastAPI', group: 'Backend' },
  { label: 'Spring Boot', group: 'Backend' },
  { label: 'ASP.NET Core', group: 'Backend' },
  { label: 'Laravel', group: 'Backend' },
  { label: 'GraphQL', group: 'Backend' },
  { label: 'React Native', group: 'Mobile' },
  { label: 'Flutter', group: 'Mobile' },
  { label: 'Android', group: 'Mobile' },
  { label: 'iOS', group: 'Mobile' },
  { label: 'PostgreSQL', group: 'Databases' },
  { label: 'MySQL', group: 'Databases' },
  { label: 'MongoDB', group: 'Databases' },
  { label: 'Redis', group: 'Databases' },
  { label: 'SQLite', group: 'Databases' },
  { label: 'Oracle', group: 'Databases' },
  { label: 'SQL Server', group: 'Databases' },
  { label: 'Elasticsearch', group: 'Databases' },
  { label: 'DynamoDB', group: 'Databases' },
  { label: 'Firebase', group: 'Databases' },
  { label: 'AWS', group: 'Cloud' },
  { label: 'Microsoft Azure', group: 'Cloud' },
  { label: 'Google Cloud', group: 'Cloud' },
  { label: 'Vercel', group: 'Cloud' },
  { label: 'Netlify', group: 'Cloud' },
  { label: 'Cloudflare', group: 'Cloud' },
  { label: 'Docker', group: 'DevOps' },
  { label: 'Kubernetes', group: 'DevOps' },
  { label: 'Terraform', group: 'DevOps' },
  { label: 'Ansible', group: 'DevOps' },
  { label: 'Jenkins', group: 'DevOps' },
  { label: 'GitHub Actions', group: 'DevOps' },
  { label: 'GitLab CI', group: 'DevOps' },
  { label: 'Nginx', group: 'DevOps' },
  { label: 'Linux', group: 'DevOps' },
  { label: 'Git', group: 'Tools' },
  { label: 'Jira', group: 'Tools' },
  { label: 'Postman', group: 'Tools' },
  { label: 'VS Code', group: 'Tools' },
  { label: 'Figma', group: 'Tools' },
  { label: 'Storybook', group: 'Tools' },
  { label: 'Jest', group: 'Testing' },
  { label: 'Vitest', group: 'Testing' },
  { label: 'Cypress', group: 'Testing' },
  { label: 'Playwright', group: 'Testing' },
  { label: 'Selenium', group: 'Testing' },
  { label: 'Pandas', group: 'Data & AI' },
  { label: 'NumPy', group: 'Data & AI' },
  { label: 'TensorFlow', group: 'Data & AI' },
  { label: 'PyTorch', group: 'Data & AI' },
  { label: 'Power BI', group: 'Data & AI' },
  { label: 'Tableau', group: 'Data & AI' },
]

const toItem = (option: SkillSelectorOption): Item => (typeof option === 'string' ? { label: option } : option)
const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

function highlight(label: string, query: string) {
  const start = normalize(label).indexOf(normalize(query))
  if (!query.trim() || start < 0) return label
  const length = query.trim().length
  return (
    <>
      {label.slice(0, start)}
      <mark className="rounded-sm bg-amber-100 text-inherit">{label.slice(start, start + length)}</mark>
      {label.slice(start + length)}
    </>
  )
}

export function SkillSelector({
  label = 'Skill',
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  options = defaultSkills,
  value,
  defaultValue = '',
  onChange,
  onBlur,
  strict = false,
  maxResults = 50,
  placeholder = 'Enter or pick a skill',
  emptyText,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  maxLength = 80,
  ref,
  className,
}: SkillSelectorProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const listId = `${id}-list`
  const messageId = `${id}-message`

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  const [innerText, setInnerText] = useState(defaultValue)
  const text = value !== undefined ? value : innerText
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  // Show the whole list when opened with the button / arrow, filtered when typing.
  const [filtering, setFiltering] = useState(false)

  const items = useMemo(() => options.map(toItem), [options])
  const exact = items.find((item) => normalize(item.label) === normalize(text))
  const visible = useMemo(() => {
    const q = normalize(text)
    if (!filtering || !q) return items.slice(0, maxResults)
    return items
      .filter((item) => normalize(item.label).includes(q))
      .sort((a, b) => Number(!normalize(a.label).startsWith(q)) - Number(!normalize(b.label).startsWith(q)))
      .slice(0, maxResults)
  }, [items, text, filtering, maxResults])

  const listOpen = open && !disabled && !readOnly && (visible.length > 0 || filtering)

  useEffect(() => {
    if (listOpen && activeIndex >= 0) document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [listOpen, activeIndex, id])

  const setText = (next: string) => {
    if (value === undefined) setInnerText(next)
    if (next !== text) onChange?.(next)
  }

  const openList = (filter: boolean) => {
    setFiltering(filter)
    const selectedIndex = items.findIndex((item) => item.label === text)
    setActiveIndex(filter ? -1 : selectedIndex)
    setOpen(true)
  }

  const pick = (item: Item) => {
    setText(item.label)
    setOpen(false)
    setActiveIndex(-1)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value)
    setFiltering(true)
    setActiveIndex(-1)
    setOpen(true)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!listOpen) return openList(false)
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => {
        const next = index + step
        if (next >= visible.length) return -1 // back to the typed text
        if (next < -1) return visible.length - 1
        return next
      })
    } else if (event.key === 'Enter' && listOpen && activeIndex >= 0 && visible[activeIndex]) {
      event.preventDefault()
      pick(visible[activeIndex])
    } else if (event.key === 'Escape' && listOpen) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    setOpen(false)
    // Strict: text must be a list value. Matching text gets the list's spelling ("computer science" -> "Computer Science").
    if (exact && exact.label !== text) setText(exact.label)
    else if (strict && text && !exact) setText('')
    else if (text !== text.trim()) setText(text.trim())
    onBlur?.()
  }

  const message = error ? (error === true ? null : error) : (helperText ?? (strict ? 'Pick one from the list' : null))
  const query = filtering ? text : ''

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <label htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </label>
      )}

      <div className="relative">
        <div
          className={cn(
            'flex h-10 w-full items-center gap-1 rounded-md border bg-white pr-1 pl-3 text-base text-slate-900 transition-colors sm:text-sm',
            error ? 'border-red-600' : listOpen ? 'border-blue-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
            readOnly && 'bg-slate-50',
            disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
          )}
        >
          <input
            ref={setRefs}
            id={id}
            name={name}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={listOpen}
            aria-controls={listOpen ? listId : undefined}
            aria-activedescendant={listOpen && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={message != null ? messageId : undefined}
            autoComplete="off"
            value={text}
            placeholder={placeholder}
            maxLength={maxLength}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onClick={() => !listOpen && openList(false)}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
          />
          {text && !disabled && !readOnly && (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => {
                setText('')
                inputRef.current?.focus()
              }}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiXMark aria-hidden="true" className="size-4" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            aria-label={listOpen ? 'Hide suggestions' : 'Show suggestions'}
            disabled={disabled || readOnly}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              inputRef.current?.focus()
              if (listOpen) setOpen(false)
              else openList(false)
            }}
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed"
          >
            <HiChevronDown aria-hidden="true" className={cn('size-4 transition-transform', listOpen && 'rotate-180')} />
          </button>
        </div>

        {listOpen && (
          <div
            id={listId}
            role="listbox"
            aria-label="Suggestions"
            className={cn('absolute inset-x-0 top-full z-50 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-slate-300 bg-white p-1', scrollbarThin)}
          >
            {visible.map((item, index) => {
              const selected = item.label === text
              const showGroup = !query && item.group && item.group !== visible[index - 1]?.group
              return (
                <div key={item.label}>
                  {showGroup && (
                    <div role="presentation" className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      {item.group}
                    </div>
                  )}
                  <div
                    id={`${id}-option-${index}`}
                    role="option"
                    aria-selected={selected}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseMove={() => index !== activeIndex && setActiveIndex(index)}
                    onClick={() => pick(item)}
                    className={cn(
                      'flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm',
                      index === activeIndex && 'bg-slate-100',
                      selected ? 'font-medium text-blue-700' : 'text-slate-800',
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{highlight(item.label, query)}</span>
                      {item.description && <span className="block truncate text-xs font-normal text-slate-500">{item.description}</span>}
                    </span>
                    {selected && <HiCheck aria-hidden="true" className="size-4 shrink-0 text-blue-600" />}
                  </div>
                </div>
              )
            })}
            {visible.length === 0 && (
              <div className="px-2.5 py-3 text-sm text-slate-500">
                {strict ? `No match for “${text}”` : (emptyText ?? `No suggestions – “${text}” will be used`)}
              </div>
            )}
          </div>
        )}
      </div>

      <div aria-live="polite" className="sr-only">
        {listOpen && filtering ? `${visible.length} suggestions` : ''}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
