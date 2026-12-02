/**
 * Download a file safely:
 * - a local File / Blob: through a temporary object URL;
 * - a stored file: fetched with the user's credentials (cookies / token), never by putting a token in the URL.
 */
export async function downloadFile(source: Blob | string, fileName: string, init?: { headers?: Record<string, string> }) {
  let blob: Blob
  if (typeof source === 'string') {
    const response = await fetch(source, { credentials: 'include', headers: init?.headers })
    if (!response.ok) throw new Error(`Download failed (${response.status})`)
    blob = await response.blob()
  } else blob = source

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
