import type { Theme } from '../types/priceConfig'

/** Lagret valg vinner; uten valg følger vi systemet. */
export const resolveTheme = (stored: Theme | null, prefersDark: boolean): Theme =>
  stored ?? (prefersDark ? 'dark' : 'light')
