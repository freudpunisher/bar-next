import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string | null) {
  if (amount === null || amount === undefined) return '-'
  const formatted = new Intl.NumberFormat('fr-BI', {
    style: 'currency',
    currency: 'BIF',
    currencyDisplay: 'narrowSymbol',
  }).format(Number(amount))

  // Ensure it uses "FBU" as requested if the Narrow symbol isn't exactly that
  return formatted.replace('BIF', 'FBU').replace('FBu', 'FBU')
}
