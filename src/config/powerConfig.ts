import type { PriceOptions, WeatherOptions, Zone } from '../types/priceConfig'

/** Fast bunngrense – verken sync-skript eller UI tillater datoer før denne. */
export const MIN_START_DATE = '2026-01-01'

/** Satser 2026, alle eks. mva. Verifiser mot offisielle kilder ved årsskifte. */
export const STROMSTOTTE_THRESHOLD = 0.77
export const STROMSTOTTE_SHARE = 0.9
export const NORGESPRIS = 0.4
export const CONSUMPTION_TAX = 0.0713
export const ENOVA_FEE = 0.01
export const VAT_FACTOR = 1.25
export const SUPPORT_MONTHLY_CAP_KWH = 5000

export const ZONE_LABELS: Record<Zone, string> = {
  NO1: 'NO1 Øst-Norge',
  NO2: 'NO2 Sør-Norge',
  NO3: 'NO3 Midt-Norge',
  NO4: 'NO4 Nord-Norge',
  NO5: 'NO5 Vest-Norge',
}
export const ZONE_LIST = Object.keys(ZONE_LABELS) as Zone[]
export const DEFAULT_ZONE: Zone = 'NO5'

export const DEFAULT_OPTIONS: PriceOptions = {
  support: 'none',
  includeConsumptionTax: true,
  finnmarkNordTroms: false,
  includeEnova: true,
  includeGridFee: true,
  gridDayOre: 30,
  gridNightOre: 20,
  includeMarkup: false,
  markupOre: 4,
  includeVat: true,
}

export const DEFAULT_WEATHER: WeatherOptions = { temperature: false, wind: false, icons: false }

export const SETTINGS_KEY = 'stromapp.settings.v1'

/** Perioder over dette antallet dager vises som dagssnitt. */
export const HOURLY_MAX_DAYS = 7
