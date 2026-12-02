/** Common email domains: used for suggestions after "@" and for typo checks. */
export const commonEmailDomains = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'live.com',
  'proton.me',
  'protonmail.com',
  'rediffmail.com',
  'yahoo.co.in',
  'zoho.com',
  'aol.com',
]

const commonEndings = ['com', 'net', 'org', 'in', 'co.in', 'co.uk', 'io', 'me', 'edu']

/** "Enter a valid email…" message, or true when the address looks right. Empty is left to "required". */
export function validateEmail(value: string): string | true {
  const email = value.trim()
  if (!email) return true
  if (/\s/.test(email)) return 'Email cannot contain spaces'
  const at = email.lastIndexOf('@')
  if (at < 1) return 'Add an @ and the part before it, e.g. name@example.com'
  const local = email.slice(0, at)
  const domain = email.slice(at + 1)
  if (!domain) return 'Add the part after @, e.g. example.com'
  if (email.indexOf('@') !== at) return 'Use only one @'
  if (local.length > 64 || email.length > 254) return 'This email is too long'
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return 'Check the dots before the @'
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)) return 'The part before @ has a character that is not allowed'
  if (!domain.includes('.')) return 'Add the ending after the domain, e.g. .com'
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(domain) || domain.split('.').some((part) => part.startsWith('-') || part.endsWith('-')))
    return 'Check the part after @, e.g. example.com'
  return true
}

/** How many single-letter edits turn a into b. */
function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = temp
    }
  }
  return row[b.length]
}

/** "name@gmial.con" -> "name@gmail.com". null when nothing looks wrong. */
export function suggestEmailFix(value: string) {
  const email = value.trim().toLowerCase()
  const at = email.lastIndexOf('@')
  if (at < 1) return null
  const local = email.slice(0, at)
  const domain = email.slice(at + 1)
  if (!domain || commonEmailDomains.includes(domain)) return null

  // Close to a well-known domain (gmial.com, hotmal.com, gmail.co)
  const closest = commonEmailDomains
    .map((known) => ({ known, distance: editDistance(domain, known) }))
    .sort((a, b) => a.distance - b.distance)[0]
  if (closest && closest.distance > 0 && closest.distance <= 2) return `${local}@${closest.known}`

  // Typo in the ending (example.con, example.cmo)
  const dot = domain.lastIndexOf('.')
  if (dot > 0) {
    const ending = domain.slice(dot + 1)
    // One wrong letter (.con) or two letters swapped (.cmo)
    const swapped = (a: string, b: string) => a.length === b.length && [...a].sort().join('') === [...b].sort().join('')
    const fixedEnding = commonEndings.find(
      (known) => known !== ending && !known.includes('.') && ending.length >= 2 && (editDistance(ending, known) === 1 || swapped(ending, known)),
    )
    if (fixedEnding && !commonEndings.includes(ending)) return `${local}@${domain.slice(0, dot)}.${fixedEnding}`
  }
  return null
}
