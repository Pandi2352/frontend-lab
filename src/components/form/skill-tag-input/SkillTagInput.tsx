/*
  Add skills as tags with grouped suggestions; known skills get a color per category. No duplicates, click a tag to edit.
  Usage:
    <SkillTagInput value={skills} onChange={setSkills} max={30} />
*/
import { useId, useMemo, useRef, useState, type ClipboardEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiPencil, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { scrollbarThin } from '@/lib/styles'

export type SkillSuggestion = string | { label: string; group?: string }

export type SkillTagInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value?: string[]
  defaultValue?: string[]
  onChange?: (tags: string[]) => void
  onBlur?: () => void
  /** Suggestions while typing (strings or { label, group }). */
  suggestions?: SkillSuggestion[]
  /** Allow tags that are not suggestions. Default true. */
  allowCustom?: boolean
  /** Most tags. */
  max?: number
  /** Longest tag. Default 40. */
  maxTagLength?: number
  /** Extra check per tag: return a message to reject it. */
  validateTag?: (tag: string) => string | true
  placeholder?: string
  /** Color class for tags (e.g. by category). */
  tagClassName?: (tag: string) => string | undefined
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

const skillGroups: [string, string, string][] = [
  ['Programming languages', 'JavaScript, TypeScript, Python, Java, C, C++, C#, Go, Rust, Kotlin, Swift, PHP, Ruby, Dart, SQL', 'bg-blue-50 text-blue-800'],
  ['Frontend', 'React, Next.js, Angular, Vue.js, Svelte, Redux, Tailwind CSS, HTML, CSS, Sass', 'bg-cyan-50 text-cyan-800'],
  ['Backend', 'Node.js, Express, NestJS, Django, Flask, FastAPI, Spring Boot, ASP.NET Core, Laravel, GraphQL', 'bg-violet-50 text-violet-800'],
  ['Mobile', 'React Native, Flutter, Android, iOS', 'bg-pink-50 text-pink-800'],
  ['Databases', 'PostgreSQL, MySQL, MongoDB, Redis, SQLite, Oracle, SQL Server, Elasticsearch, DynamoDB, Firebase', 'bg-amber-50 text-amber-800'],
  ['Cloud', 'AWS, Microsoft Azure, Google Cloud, Vercel, Netlify, Cloudflare', 'bg-sky-50 text-sky-800'],
  ['DevOps', 'Docker, Kubernetes, Terraform, Ansible, Jenkins, GitHub Actions, GitLab CI, Nginx, Linux', 'bg-green-50 text-green-800'],
  ['Tools', 'Git, Jira, Postman, VS Code, Figma, Storybook', 'bg-slate-100 text-slate-800'],
  ['Testing', 'Jest, Vitest, Cypress, Playwright, Selenium', 'bg-orange-50 text-orange-800'],
  ['Data & AI', 'Pandas, NumPy, TensorFlow, PyTorch, Power BI, Tableau', 'bg-teal-50 text-teal-800'],
]
const defaultSkillSuggestions: SkillSuggestion[] = skillGroups.flatMap(([group, names]) => names.split(', ').map((label) => ({ label, group })))
/** Color per category for known skills. */
const skillColor = (tag: string) => skillGroups.find(([, names]) => names.split(', ').some((n) => n.toLowerCase() === tag.toLowerCase()))?.[2]

const toItem = (s: SkillSuggestion) => (typeof s === 'string' ? { label: s } : s)
const norm = (s: string) => s.trim().toLowerCase()

export function SkillTagInput({
  label = 'Technical skills',
  required = false,
  optional = false,
  helperText,
  error,
  value,
  defaultValue = [],
  onChange,
  onBlur,
  suggestions = defaultSkillSuggestions,
  allowCustom = true,
  max,
  maxTagLength = 40,
  validateTag,
  placeholder = 'Type a skill and press Enter',
  tagClassName = skillColor,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  ref,
  className,
}: SkillTagInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const listId = `${id}-list`
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  const [inner, setInner] = useState<string[]>(defaultValue)
  const tags = value !== undefined ? value : inner
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [open, setOpen] = useState(false)
  const full = max != null && tags.length >= max

  const items = useMemo(() => suggestions.map(toItem), [suggestions])
  const visible = useMemo(() => {
    const q = norm(text)
    const taken = new Set(tags.map(norm))
    return items
      .filter((item) => !taken.has(norm(item.label)) && (!q || norm(item.label).includes(q)))
      .sort((a, b) => Number(!norm(a.label).startsWith(q)) - Number(!norm(b.label).startsWith(q)))
      .slice(0, 8)
  }, [items, text, tags])
  const listOpen = open && !disabled && !readOnly && !full && visible.length > 0

  const commit = (next: string[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }

  /** Adds tags, skipping duplicates and invalid ones. Returns true when something was added. */
  const add = (raw: string[]) => {
    const next = [...tags]
    const problems: string[] = []
    for (const candidate of raw) {
      const tag = candidate.trim().replace(/\s+/g, ' ')
      if (!tag) continue
      // Use the suggestion's spelling when it matches ("react" -> "React").
      const known = items.find((item) => norm(item.label) === norm(tag))
      const final = known?.label ?? tag
      if (next.some((t) => norm(t) === norm(final))) problems.push(`“${final}” is already added`)
      else if (!known && !allowCustom) problems.push(`Pick “${tag}” from the suggestions`)
      else if (final.length > maxTagLength) problems.push(`Keep each one under ${maxTagLength} characters`)
      else if (max != null && next.length >= max) problems.push(`You can add up to ${max}`)
      else {
        const check = validateTag?.(final) ?? true
        if (check !== true) problems.push(check)
        else next.push(final)
      }
    }
    setProblem(problems[0] ?? null)
    if (next.length !== tags.length) commit(next)
    return next.length !== tags.length
  }

  const remove = (index: number) => {
    commit(tags.filter((_, i) => i !== index))
    setProblem(null)
    inputRef.current?.focus()
  }

  /** Click a tag: put it back in the box to change it. */
  const edit = (index: number) => {
    setText(tags[index])
    commit(tags.filter((_, i) => i !== index))
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!listOpen) return
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      // Cycle through suggestions; -1 = back to the typed text.
      setActiveIndex((i) => {
        const next = i + step
        if (next >= visible.length) return -1
        if (next < -1) return visible.length - 1
        return next
      })
    } else if (event.key === 'Enter' || event.key === ',' || (event.key === 'Tab' && text.trim())) {
      if (!text.trim() && event.key !== 'Enter') return
      event.preventDefault()
      const picked = listOpen && activeIndex >= 0 ? visible[activeIndex].label : text
      if (add([picked])) setText('')
      setActiveIndex(-1)
    } else if (event.key === 'Backspace' && !text && tags.length) {
      remove(tags.length - 1)
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  // Pasting "React, Vue; Node" adds three tags.
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text')
    if (!/[,;\n]/.test(pasted)) return
    event.preventDefault()
    add(pasted.split(/[,;\n]/))
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    setOpen(false)
    if (text.trim() && add([text])) setText('')
    onBlur?.()
  }

  const message = problem ?? (error && error !== true ? error : null) ?? helperText ?? null
  const isError = Boolean(problem || error)

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={id} className="text-sm font-medium text-slate-800">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-red-600">
                *
              </span>
            )}
            {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
          </label>
          {max != null && <span className="text-xs text-slate-500 tabular-nums">{tags.length}/{max}</span>}
        </div>
      )}

      <div
        onMouseDown={(event) => {
          if ((event.target as HTMLElement).closest('button, input')) return
          event.preventDefault()
          inputRef.current?.focus()
        }}
        className={cn(
          'flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border bg-white px-2 py-1.5 text-base sm:text-sm',
          isError ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          (disabled || readOnly) && 'bg-slate-50',
          disabled && 'opacity-60',
          !disabled && 'cursor-text',
        )}
      >
        {tags.map((tag, index) => (
          <span key={tag} className={cn('inline-flex h-7 max-w-full items-center gap-0.5 rounded-md bg-slate-100 pl-2 text-[13px] font-medium text-slate-800', tagClassName?.(tag))}>
            <button
              type="button"
              onClick={() => edit(index)}
              disabled={disabled || readOnly}
              title="Click to edit"
              className="group/tag inline-flex min-w-0 cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <span className="truncate">{tag}</span>
              <HiPencil aria-hidden="true" className="size-3 opacity-0 group-hover/tag:opacity-60" />
              <span className="sr-only">, edit</span>
            </button>
            {!readOnly && (
              <button
                type="button"
                onClick={() => remove(index)}
                disabled={disabled}
                aria-label={`Remove ${tag}`}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded opacity-70 hover:bg-black/10 hover:opacity-100"
              >
                <HiXMark aria-hidden="true" className="size-3.5" />
              </button>
            )}
          </span>
        ))}
        {!readOnly && (
          <input
            ref={setRefs}
            id={id}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={listOpen}
            aria-controls={listOpen ? listId : undefined}
            aria-activedescendant={listOpen && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
            aria-invalid={isError || undefined}
            autoComplete="off"
            value={text}
            disabled={disabled || full}
            placeholder={full ? `Maximum of ${max} reached` : tags.length ? '' : placeholder}
            onChange={(event) => {
              setText(event.target.value)
              setProblem(null)
              setOpen(true)
              setActiveIndex(-1)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            className="h-7 min-w-24 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
          />
        )}
        {tags.length > 1 && !disabled && !readOnly && (
          <button type="button" onClick={() => commit([])} aria-label="Remove all" className="ml-auto inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100">
            <HiXMark aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>

      {listOpen && (
        <div id={listId} role="listbox" aria-label="Suggestions" className={cn('absolute inset-x-0 top-full z-50 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-300 bg-white p-1', scrollbarThin)}>
          {visible.map((item, index) => (
            <div
              key={item.label}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => {
                if (add([item.label])) setText('')
              }}
              className={cn('flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm text-slate-800', index === activeIndex && 'bg-slate-100')}
            >
              {item.label}
              {item.group && <span className="text-xs text-slate-500">{item.group}</span>}
            </div>
          ))}
        </div>
      )}

      {message != null && <p className={cn('text-[13px] leading-5', isError ? 'text-red-600' : 'text-slate-500')}>{message}</p>}
      <span aria-live="polite" className="sr-only">{`${tags.length} added`}</span>
      {name && tags.map((tag) => <input key={tag} type="hidden" name={`${name}[]`} value={tag} />)}
    </div>
  )
}
