import { findPhoneCountry, phoneCountries } from '@/lib/phoneCountries'

/** Puts digits into the country pattern: "9876543210" -> "98765 43210". Extra digits are added at the end. */
export function formatPhone(digits: string, iso: string) {
  const pattern = findPhoneCountry(iso)?.pattern ?? '### ### ### ### ##'
  let result = ''
  let index = 0
  for (const char of pattern) {
    if (index >= digits.length) break
    if (char === '#') result += digits[index++]
    else result += char
  }
  return result + digits.slice(index)
}

/** "Enter a 10-digit number for India", or true when fine. Empty is left to "required". */
export function validatePhone(digits: string, iso: string): string | true {
  if (!digits) return true
  const country = findPhoneCountry(iso)
  if (!country) return 'Choose a country code'
  const [min, max] = country.length
  if (digits.length < min || digits.length > max) {
    const size = min === max ? `${min}-digit` : `${min} to ${max} digit`
    return `Enter a ${size} number for ${country.name}`
  }
  if (iso === 'IN' && !/^[6-9]/.test(digits)) return 'Indian mobile numbers start with 6, 7, 8 or 9'
  if (/^(\d)\1+$/.test(digits)) return 'This does not look like a real number'
  return true
}

/** International format for APIs: "+919876543210". */
export const toE164 = (digits: string, iso: string) => `+${findPhoneCountry(iso)?.dial ?? ''}${digits}`

// Some countries share a calling code (+1 US / Canada, +44 UK / Guernsey …). Pasted numbers go to the main one.
const mainCountryForDial: Record<string, string> = { '1': 'US', '7': 'RU', '44': 'GB', '47': 'NO', '61': 'AU', '212': 'MA', '262': 'RE', '358': 'FI', '599': 'CW' }

/** "+44 7911 123456" -> { iso: "GB", digits: "7911123456" }. Longest calling code wins. */
export function parseInternational(text: string) {
  const all = text.replace(/\D/g, '')
  const matches = phoneCountries.filter((country) => all.startsWith(country.dial)).sort((a, b) => b.dial.length - a.dial.length)
  const longest = matches[0]?.dial
  const country = matches.find((c) => c.dial === longest && mainCountryForDial[longest] === c.iso) ?? matches[0]
  return country ? { iso: country.iso, digits: all.slice(country.dial.length) } : null
}
