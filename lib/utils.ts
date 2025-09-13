import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwindcss-merge'

export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(' ')
}
