import { DEFAULT_OPTIONS, DEFAULT_WEATHER, DEFAULT_ZONE, SETTINGS_KEY } from '../config/powerConfig'
import type { PriceOptions, PriceUnit, Theme, WeatherOptions, Zone } from '../types/priceConfig'

export interface Settings {
  zone: Zone
  options: PriceOptions
  weather: WeatherOptions
  unit: PriceUnit
  /** null = følg systemet */
  theme: Theme | null
}

export const DEFAULT_SETTINGS: Settings = {
  zone: DEFAULT_ZONE,
  options: DEFAULT_OPTIONS,
  weather: DEFAULT_WEATHER,
  unit: 'kr',
  theme: null,
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

/** Fletter alltid lagrede verdier med defaults, slik at nye felt aldri blir undefined/NaN. */
export function mergeSettings(parsed: Partial<Settings> | null | undefined): Settings {
  return {
    zone: parsed?.zone ?? DEFAULT_SETTINGS.zone,
    options: { ...DEFAULT_OPTIONS, ...parsed?.options },
    weather: { ...DEFAULT_WEATHER, ...parsed?.weather },
    unit: parsed?.unit ?? DEFAULT_SETTINGS.unit,
    theme: parsed?.theme ?? DEFAULT_SETTINGS.theme,
  }
}

export function loadSettings(storage: StorageLike | undefined): Settings {
  try {
    const raw = storage?.getItem(SETTINGS_KEY)
    return mergeSettings(raw ? (JSON.parse(raw) as Partial<Settings>) : null)
  } catch {
    return mergeSettings(null)
  }
}

export function saveSettings(storage: StorageLike | undefined, settings: Settings): void {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    /* privat modus / full lagring – ignorer */
  }
}
