import { useEffect, useMemo, useState } from 'react'
import type { PriceOptions, PriceUnit, Theme, WeatherOptions, Zone } from '../types/priceConfig'
import { loadSettings, saveSettings, type Settings } from '../utils/settingsStorage'

export interface SettingsActions {
  setZone: (zone: Zone) => void
  patchOptions: (patch: Partial<PriceOptions>) => void
  patchWeather: (patch: Partial<WeatherOptions>) => void
  setUnit: (unit: PriceUnit) => void
  setTheme: (theme: Theme) => void
}

export function useSettings(): { settings: Settings; actions: SettingsActions } {
  const [settings, setSettings] = useState<Settings>(() => loadSettings(window.localStorage))
  useEffect(() => saveSettings(window.localStorage, settings), [settings])
  const actions = useMemo<SettingsActions>(
    () => ({
      setZone: (zone) => setSettings((s) => ({ ...s, zone })),
      patchOptions: (p) => setSettings((s) => ({ ...s, options: { ...s.options, ...p } })),
      patchWeather: (p) => setSettings((s) => ({ ...s, weather: { ...s.weather, ...p } })),
      setUnit: (unit) => setSettings((s) => ({ ...s, unit })),
      setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
    }),
    [],
  )
  return { settings, actions }
}
