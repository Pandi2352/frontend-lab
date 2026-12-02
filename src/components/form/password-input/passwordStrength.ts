export const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
export const strengthColors = ['bg-red-500', 'bg-red-500', 'bg-amber-500', 'bg-lime-600', 'bg-green-600']

/** 0-4: one point each for 8+ characters, upper + lower case, a number, a symbol. */
export function getPasswordStrength(password: string) {
  if (!password) return 0
  let score = 0
  if (password.length >= 8) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return score
}
