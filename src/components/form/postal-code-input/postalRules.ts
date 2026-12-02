/** Postal code rules per country: name, format, example and check. */
export type PostalRule = {
  /** What the country calls it: "PIN code", "ZIP code", "Postcode" … */
  name: string
  example: string
  pattern: RegExp
  /** Letters allowed? (changes the phone keyboard) */
  alphanumeric: boolean
  maxLength: number
  /** Clean up while typing (upper case, spaces). */
  format: (text: string) => string
}

const digitsOnly = (max: number) => (text: string) => text.replace(/\D/g, '').slice(0, max)

const rules: Record<string, PostalRule> = {
  IN: { name: 'PIN code', example: '600020', pattern: /^[1-9]\d{5}$/, alphanumeric: false, maxLength: 6, format: digitsOnly(6) },
  US: {
    name: 'ZIP code',
    example: '94105',
    pattern: /^\d{5}(-\d{4})?$/,
    alphanumeric: false,
    maxLength: 10,
    // 941051234 -> 94105-1234
    format: (text) => {
      const d = text.replace(/\D/g, '').slice(0, 9)
      return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
    },
  },
  GB: {
    name: 'Postcode',
    example: 'SW1A 1AA',
    pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/,
    alphanumeric: true,
    maxLength: 8,
    // sw1a1aa -> SW1A 1AA (the last three characters are the inward part)
    format: (text) => {
      const c = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)
      return c.length > 4 ? `${c.slice(0, -3)} ${c.slice(-3)}` : c
    },
  },
  CA: {
    name: 'Postal code',
    example: 'K1A 0B1',
    pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/,
    alphanumeric: true,
    maxLength: 7,
    format: (text) => {
      const c = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
      return c.length > 3 ? `${c.slice(0, 3)} ${c.slice(3)}` : c
    },
  },
  AU: { name: 'Postcode', example: '2000', pattern: /^\d{4}$/, alphanumeric: false, maxLength: 4, format: digitsOnly(4) },
  DE: { name: 'Postleitzahl', example: '10115', pattern: /^\d{5}$/, alphanumeric: false, maxLength: 5, format: digitsOnly(5) },
  FR: { name: 'Code postal', example: '75001', pattern: /^\d{5}$/, alphanumeric: false, maxLength: 5, format: digitsOnly(5) },
  SG: { name: 'Postal code', example: '018956', pattern: /^\d{6}$/, alphanumeric: false, maxLength: 6, format: digitsOnly(6) },
  JP: {
    name: 'Postal code',
    example: '100-0001',
    pattern: /^\d{3}-?\d{4}$/,
    alphanumeric: false,
    maxLength: 8,
    format: (text) => {
      const d = text.replace(/\D/g, '').slice(0, 7)
      return d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d
    },
  },
}

/** Countries that do not use postal codes. */
const noPostalCode = new Set(['AE', 'QA', 'HK', 'AO', 'AG', 'BS', 'BZ', 'BJ', 'BW', 'BF', 'BI', 'CM', 'CF', 'KM', 'CG', 'CD', 'CK', 'DJ', 'DM', 'GQ', 'ER', 'FJ', 'GA', 'GM', 'GH', 'GD', 'GY', 'KI', 'ML', 'MR', 'NR', 'NU', 'KP', 'RW', 'KN', 'ST', 'SC', 'SL', 'SB', 'SR', 'SY', 'TG', 'TK', 'TO', 'TV', 'UG', 'VU', 'YE', 'ZW'])

const fallback: PostalRule = {
  name: 'Postal code',
  example: '',
  pattern: /^[A-Z0-9][A-Z0-9 -]{1,9}$/,
  alphanumeric: true,
  maxLength: 10,
  format: (text) => text.toUpperCase().replace(/[^A-Z0-9 -]/g, '').slice(0, 10),
}

export const getPostalRule = (country: string | null | undefined) => rules[country ?? ''] ?? fallback

export const usesPostalCode = (country: string | null | undefined) => !noPostalCode.has(country ?? '')

/** "Enter a 6-digit PIN code, e.g. 600020", or true. Empty is left to "required". */
export function validatePostalCode(code: string, country: string | null | undefined): string | true {
  if (!code) return true
  const rule = getPostalRule(country)
  if (rule.pattern.test(code.toUpperCase())) return true
  if (country === 'IN') return code.length !== 6 ? 'Enter a 6-digit PIN code' : 'A PIN code cannot start with 0'
  return rule.example ? `Enter a valid ${rule.name}, e.g. ${rule.example}` : `Enter a valid ${rule.name}`
}
