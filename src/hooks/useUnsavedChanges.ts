import { useEffect } from 'react'
import { useBlocker } from 'react-router-dom'

/**
 * Warns before losing unsaved work: closing / reloading the tab (beforeunload) and in-app navigation
 * (router blocker). Returns the blocker so you can show your own "Leave without saving?" dialog.
 * Needs a data router (createBrowserRouter).
 */
export function useUnsavedChanges(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  return useBlocker(({ currentLocation, nextLocation }) => isDirty && currentLocation.pathname !== nextLocation.pathname)
}
