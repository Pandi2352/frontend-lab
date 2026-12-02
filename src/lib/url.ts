/** URL checks shared by the URL inputs. */

export type UrlStatus = 'empty' | 'valid' | 'warning' | 'invalid'
export type UrlCheck = { status: UrlStatus; message?: string; normalized: string; url?: URL }

export type UrlRules = {
  /** Only these sites, e.g. ["github.com"] (subdomains and www are fine). */
  allowedDomains?: string[]
  /** Name of the site for messages, e.g. "GitHub". */
  domainLabel?: string
  /** Shape of the path, e.g. a profile: /^\/[\w-]+\/?$/. */
  pathPattern?: RegExp
  pathMessage?: string
  /** http is an error (default: only a warning). */
  requireHttps?: boolean
}

/** " github.com/me/ " -> "https://github.com/me". */
export function normalizeUrl(text: string) {
  let value = text.trim()
  if (!value) return ''
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(value)) value = `https://${value}`
  return value.replace(/\/+$/, '')
}

export function checkUrl(text: string, rules: UrlRules = {}): UrlCheck {
  const normalized = normalizeUrl(text)
  if (!normalized) return { status: 'empty', normalized }
  if (/\s/.test(text.trim())) return { status: 'invalid', normalized, message: "A link can't contain spaces" }

  let url: URL
  try {
    url = new URL(normalized)
  } catch {
    return { status: 'invalid', normalized, message: 'Enter a valid web address, e.g. https://example.com' }
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return { status: 'invalid', normalized, message: 'Only http and https links are allowed' }
  if (!/\.[a-z]{2,}$/i.test(url.hostname)) return { status: 'invalid', normalized, message: 'Add the domain ending, e.g. .com' }

  if (rules.allowedDomains?.length) {
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    const ok = rules.allowedDomains.some((domain) => host === domain || host.endsWith(`.${domain}`))
    if (!ok) return { status: 'invalid', normalized, url, message: `Enter a ${rules.domainLabel ?? rules.allowedDomains[0]} link (${rules.allowedDomains[0]}/…)` }
  }
  if (rules.pathPattern && !rules.pathPattern.test(url.pathname)) {
    return { status: 'invalid', normalized, url, message: rules.pathMessage ?? 'This link does not look right' }
  }
  if (url.protocol === 'http:') {
    return rules.requireHttps
      ? { status: 'invalid', normalized, url, message: 'Use a secure https link' }
      : { status: 'warning', normalized, url, message: 'This link is not secure (http). Use https if you can.' }
  }
  return { status: 'valid', normalized, url }
}
