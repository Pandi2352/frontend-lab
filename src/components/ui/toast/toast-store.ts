/*
  Toast notifications: call from anywhere (no hook or provider needed), <Toaster /> shows them.
    toast.success('Saved')
    toast.error('Could not save', { description: 'Check your connection.', action: { label: 'Retry', onClick: save } })
    const id = toast.loading('Uploading…'); toast.update(id, { type: 'success', title: 'Uploaded' })
    toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: (e) => `Failed: ${e.message}` })
    toast.dismiss(id) / toast.dismiss()
  - Default durations: success / info 4 s, warning 6 s; errors and loading stay until dismissed.
  - Same id = update in place (no duplicate toasts for repeated events).
*/
import { useSyncExternalStore } from 'react'

export type ToastType = 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading'

export type ToastAction = { label: string; onClick: () => void }

export type ToastItem = {
  id: string
  type: ToastType
  title: string
  description?: string
  /** ms; Infinity = until dismissed. */
  duration: number
  action?: ToastAction
  dismissible: boolean
  /** Playing the exit animation. */
  leaving: boolean
  /** Changes on update, so the timer restarts. */
  version: number
}

export type ToastOptions = Partial<Pick<ToastItem, 'id' | 'description' | 'duration' | 'action' | 'dismissible'>>

const defaultDuration: Record<ToastType, number> = { default: 4000, success: 4000, info: 4000, warning: 6000, error: Infinity, loading: Infinity }
const maxStored = 20
const exitMs = 200

let toasts: ToastItem[] = []
let counter = 0
const listeners = new Set<() => void>()
const emit = (next: ToastItem[]) => {
  toasts = next
  listeners.forEach((listener) => listener())
}

function show(type: ToastType, title: string, options: ToastOptions = {}) {
  const id = options.id ?? `toast-${++counter}`
  const existing = toasts.find((t) => t.id === id)
  const item: ToastItem = {
    id,
    type,
    title,
    description: options.description,
    duration: options.duration ?? defaultDuration[type],
    action: options.action,
    dismissible: options.dismissible ?? true,
    leaving: false,
    version: (existing?.version ?? 0) + 1,
  }
  emit(existing ? toasts.map((t) => (t.id === id ? item : t)) : [...toasts, item].slice(-maxStored))
  return id
}

function dismiss(id?: string) {
  const targets = toasts.filter((t) => (id ? t.id === id : true) && !t.leaving)
  if (!targets.length) return
  emit(toasts.map((t) => (targets.includes(t) ? { ...t, leaving: true } : t)))
  setTimeout(() => emit(toasts.filter((t) => !targets.some((x) => x.id === t.id))), exitMs)
}

function update(id: string, patch: Partial<Omit<ToastItem, 'id' | 'version' | 'leaving'>>) {
  const current = toasts.find((t) => t.id === id)
  if (!current) return
  const type = patch.type ?? current.type
  emit(
    toasts.map((t) =>
      t.id === id ? { ...t, ...patch, duration: patch.duration ?? (patch.type ? defaultDuration[type] : t.duration), version: t.version + 1 } : t,
    ),
  )
}

type PromiseMessages<T> = {
  loading: string
  success: string | ((data: T) => string)
  error: string | ((error: unknown) => string)
}

function promise<T>(work: Promise<T>, messages: PromiseMessages<T>, options: ToastOptions = {}) {
  const id = show('loading', messages.loading, options)
  work.then(
    (data) => update(id, { type: 'success', title: typeof messages.success === 'function' ? messages.success(data) : messages.success }),
    (error: unknown) => update(id, { type: 'error', title: typeof messages.error === 'function' ? messages.error(error) : messages.error }),
  )
  return work
}

export const toast = Object.assign((title: string, options?: ToastOptions) => show('default', title, options), {
  success: (title: string, options?: ToastOptions) => show('success', title, options),
  error: (title: string, options?: ToastOptions) => show('error', title, options),
  warning: (title: string, options?: ToastOptions) => show('warning', title, options),
  info: (title: string, options?: ToastOptions) => show('info', title, options),
  loading: (title: string, options?: ToastOptions) => show('loading', title, options),
  promise,
  update,
  dismiss,
})

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const empty: ToastItem[] = []

/** The current toasts (used by <Toaster />). */
export function useToasts() {
  return useSyncExternalStore(
    subscribe,
    () => toasts,
    () => empty,
  )
}
