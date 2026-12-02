/*
  Which sidebar groups and sections are open ("Roadmap", "Roadmap/Guides").
  One store for the desktop sidebar and the mobile drawer, so both always agree;
  saved in localStorage so it survives a reload. First visit: only Roadmap is open.
*/
import { useSyncExternalStore } from 'react'

const key = 'frontend-lab:sidebar-open:v2'
const defaultOpen = ['Roadmap']
const listeners = new Set<() => void>()

function load(): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return defaultOpen
    const saved: unknown = JSON.parse(raw)
    return Array.isArray(saved) ? saved.filter((v): v is string => typeof v === 'string') : defaultOpen
  } catch {
    return defaultOpen
  }
}

let openGroups: readonly string[] = load()

function set(next: readonly string[]) {
  if (next === openGroups) return
  openGroups = next
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    // Private mode / full storage: keep it in memory only.
  }
  listeners.forEach((listener) => listener())
}

export function setGroupOpen(label: string, open: boolean) {
  const has = openGroups.includes(label)
  if (open && !has) set([...openGroups, label])
  if (!open && has) set(openGroups.filter((g) => g !== label))
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useGroupOpen(label: string) {
  return useSyncExternalStore(
    subscribe,
    () => openGroups.includes(label),
    () => false,
  )
}
