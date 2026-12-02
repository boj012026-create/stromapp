import { HOURLY_MAX_DAYS } from '../config/powerConfig'
import type { ChartPoint, Manifest, MonthFile, PriceOptions, PriceRow, WeatherRow, Zone } from '../types/priceConfig'
import { addSyntheticEnd, buildSeries, seriesEndMs } from '../utils/aggregatePrices'
import { computeKpis, type Kpis } from '../utils/kpis'
import { diffDays, getOsloTodayDate, monthsBetween } from '../utils/osloTime'

const BASE = import.meta.env.BASE_URL

export interface PeriodData {
  rows: PriceRow[]
  weather: WeatherRow[]
}

export interface PeriodView {
  daily: boolean
  days: number
  kpis: Kpis
  current: ChartPoint | null
  /** Serie med syntetisk sluttpunkt – kun til bruk i grafen. */
  chartData: ChartPoint[]
}

async function getJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Kunne ikke hente ${url} (HTTP ${res.status})`)
  return (await res.json()) as T
}

export async function fetchManifest(): Promise<Manifest> {
  const manifest = await getJson<Manifest>(`${BASE}data/manifest.json?t=${Date.now()}`)
  return manifest ?? { updatedAt: '', zones: {} }
}

/** Inneværende månedsfil versjoneres med manifestet; historiske caches uten parameter. */
export function monthUrl(zone: Zone, month: string, manifest: Manifest): string {
  const lastDay = manifest.zones[zone]?.to ?? getOsloTodayDate()
  const query = month === lastDay.slice(0, 7) ? `?v=${encodeURIComponent(manifest.updatedAt)}` : ''
  return `${BASE}data/${zone}/${month}.json${query}`
}

export async function fetchPeriodData(zone: Zone, from: string, to: string, manifest: Manifest): Promise<PeriodData> {
  const files = await Promise.all(
    monthsBetween(from, to).map((m) => getJson<MonthFile>(monthUrl(zone, m, manifest))),
  )
  const inRange = (t: string): boolean => t.slice(0, 10) >= from && t.slice(0, 10) <= to
  return {
    rows: files.flatMap((f) => f?.rows ?? []).filter((r) => inRange(r[0])),
    weather: files.flatMap((f) => f?.weather ?? []).filter((w) => inRange(w[0])),
  }
}

export function buildPeriodView(
  data: PeriodData,
  zone: Zone,
  options: PriceOptions,
  from: string,
  to: string,
  nowMs: number = Date.now(),
): PeriodView {
  const days = diffDays(from, to) + 1
  const daily = days > HOURLY_MAX_DAYS
  const series = buildSeries(data.rows, data.weather, zone, options, daily)
  const kpis = computeKpis(series) // før sluttpunktet legges til
  const end = seriesEndMs(series, daily)
  const current = series.find((p, i) => nowMs >= p.ms && nowMs < (series[i + 1]?.ms ?? end)) ?? null
  return { daily, days, kpis, current, chartData: addSyntheticEnd(series, end) }
}
