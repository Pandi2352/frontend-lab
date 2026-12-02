/**
 * Plain text from editor HTML (for counting, validation and safe display).
 * Never put editor HTML into the page with innerHTML without sanitizing it first.
 */
export function htmlToText(html: string) {
  if (!html) return ''
  return (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

export const countWords = (text: string) => (text ? text.split(/\s+/).filter(Boolean).length : 0)
