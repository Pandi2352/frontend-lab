/** "12.5 lakh", "1.2 crore" for INR; "125K", "1.2M" for others. */
export function salaryInWords(amount: number, currency: string) {
  const short = (n: number) => String(Number(n.toFixed(2)))
  if (currency === 'INR') {
    if (amount >= 1e7) return `${short(amount / 1e7)} crore`
    if (amount >= 1e5) return `${short(amount / 1e5)} lakh`
    if (amount >= 1e3) return `${short(amount / 1e3)} thousand`
    return String(amount)
  }
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(amount)
}
