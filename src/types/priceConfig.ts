export type Zone = 'NO1' | 'NO2' | 'NO3' | 'NO4' | 'NO5'
export type SupportScheme = 'none' | 'stromstotte' | 'norgespris'
export type PriceUnit = 'kr' | 'ore'
export type Theme = 'light' | 'dark'

/** Én prisrad i månedsfilen: [lokal ISO-tid med offset, spotpris NOK/kWh eks. mva]. */
export type PriceRow = [time: string, nok: number]
/** Én værrad: [lokal time "YYYY-MM-DDTHH:00", °C, m/s, WMO-kode]. */
export type WeatherRow = [time: string, temp: number | null, wind: number | null, code: number | null]

export interface MonthFile {
  zone: Zone
  month: string
  rows: PriceRow[]
  weather: WeatherRow[]
}

export interface ZoneManifest {
  from: string
  to: string
  missing: string[]
}

export interface Manifest {
  updatedAt: string
  zones: Partial<Record<Zone, ZoneManifest>>
}

export interface PriceOptions {
  support: SupportScheme
  includeConsumptionTax: boolean
  finnmarkNordTroms: boolean
  includeEnova: boolean
  includeGridFee: boolean
  gridDayOre: number
  gridNightOre: number
  includeMarkup: boolean
  markupOre: number
  includeVat: boolean
}

export interface WeatherOptions {
  temperature: boolean
  wind: boolean
  icons: boolean
}

export interface ChartPoint {
  /** Lokal ISO-tid (fra datafilen) – brukes til gruppering og ticks. */
  time: string
  /** Epoch ms – brukes som x-verdi i grafen. */
  ms: number
  real: number
  spot: number
  /** Støtte/besparelse i kr/kWh inkl. mva (negativ = dyrere enn spot, f.eks. Norgespris ved lav spot). */
  saving: number
  temp: number | null
  wind: number | null
  code: number | null
}
