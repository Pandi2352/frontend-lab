import { useEffect } from 'react'

/** Sets the tab title ("Users · My App") and restores the old one on unmount. Screen readers announce it on navigation. */
export function useDocumentTitle(title: string, appName = 'My App') {
  useEffect(() => {
    const previous = document.title
    document.title = title ? `${title} · ${appName}` : appName
    return () => {
      document.title = previous
    }
  }, [title, appName])
}
