import { useEffect, useState } from 'react'
import type { Theme } from '../types/priceConfig'
import { resolveTheme } from '../utils/theme'

const QUERY = '(prefers-color-scheme: dark)'

/** Setter data-theme på <html> og returnerer gjeldende tema (lagret valg, ellers systemet). */
export function useTheme(stored: Theme | null): Theme {
  const [prefersDark, setPrefersDark] = useState(() => window.matchMedia(QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const onChange = (): void => setPrefersDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  const theme = resolveTheme(stored, prefersDark)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  return theme
}
