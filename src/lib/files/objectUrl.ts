/*
  One preview URL per file (images, PDFs). The same File always gets the same URL,
  so re-renders and React's double effects in dev never break a preview.
  Call releaseObjectUrl when the file is removed to free the memory.
*/
const urls = new WeakMap<Blob, string>()

export function objectUrlFor(blob: Blob) {
  let url = urls.get(blob)
  if (!url) {
    url = URL.createObjectURL(blob)
    urls.set(blob, url)
  }
  return url
}

export function releaseObjectUrl(blob: Blob | null | undefined) {
  if (!blob) return
  const url = urls.get(blob)
  if (url) URL.revokeObjectURL(url)
  urls.delete(blob)
}
