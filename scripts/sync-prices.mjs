// Henter strømpriser (hvakosterstrommen.no) og vær (Open-Meteo) og lagrer kompakte månedsfiler i public/data.
// Avslutter alltid med exit code 0 slik at GitHub ikke pauser cron-jobben ved midlertidig nedetid.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const MIN_START_DATE = '2026-01-01'
export const ZONES = ['NO1', 'NO2', 'NO3', 'NO4', 'NO5']
const COORDS = {
  NO1: [59.91, 10.75],
  NO2: [58.15, 8.0],
  NO3: [63.43, 10.39],
  NO4: [69.65, 18.96],
  NO5: [60.39, 5.32],
}
const PAUSE_MS = 200
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// ---------- Datohjelpere (Europe/Oslo) ----------
const fmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
})

export function osloNow(now = new Date()) {
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]))
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }
}

export function addDays(date, n) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

export function listDates(from, to) {
  const out = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}

/** I dag før 13:00 (Oslo), i morgen fra og med 13:00. */
export function getMaxSyncDate(now = new Date()) {
  const { date, hour } = osloNow(now)
  return hour >= 13 ? addDays(date, 1) : date
}

// ---------- Validering og sammenslåing ----------
export function isValidPriceResponse(raw) {
  return (
    Array.isArray(raw) &&
    raw.length >= 23 &&
    raw.every((x) => typeof x?.NOK_per_kWh === 'number' && typeof x?.time_start === 'string')
  )
}

/** Flett én dato inn i en månedsfil. Idempotent: eksisterende rader for datoen erstattes. */
export function mergeDateIntoMonth(file, zone, date, apiRows) {
  const month = date.slice(0, 7)
  const base = file ?? { zone, month, rows: [], weather: [] }
  const kept = base.rows.filter((r) => r[0].slice(0, 10) !== date)
  const added = apiRows.map((r) => [r.time_start, Math.round(r.NOK_per_kWh * 10000) / 10000])
  const rows = [...kept, ...added].sort((a, b) => Date.parse(a[0]) - Date.parse(b[0]))
  return { ...base, zone, month, rows }
}

export function mergeWeatherIntoMonth(file, zone, month, weatherRows) {
  const base = file ?? { zone, month, rows: [], weather: [] }
  const map = new Map((base.weather ?? []).map((w) => [w[0], w]))
  for (const w of weatherRows) if (w[0].slice(0, 7) === month) map.set(w[0], w)
  return { ...base, weather: [...map.values()].sort((a, b) => a[0].localeCompare(b[0])) }
}

export function coveredDates(zm) {
  if (!zm) return new Set()
  const missing = new Set(zm.missing ?? [])
  return new Set(listDates(zm.from, zm.to).filter((d) => !missing.has(d)))
}

export function buildZoneManifest(dates) {
  const sorted = [...dates].sort()
  if (sorted.length === 0) return null
  const from = sorted[0]
  const to = sorted[sorted.length - 1]
  const have = new Set(sorted)
  return { from, to, missing: listDates(from, to).filter((d) => !have.has(d)) }
}

// ---------- IO ----------
async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    return null
  }
}

async function writeJson(file, data) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify(data) + '\n')
}

export async function defaultFetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.json()
}

const priceUrl = (zone, date) =>
  `https://www.hvakosterstrommen.no/api/v1/prices/${date.slice(0, 4)}/${date.slice(5, 7)}-${date.slice(8, 10)}_${zone}.json`

// ---------- Priser ----------
export async function syncZonePrices({ zone, dataDir, zoneManifest, maxDate, fetchJson, sleep, log }) {
  const have = coveredDates(zoneManifest)
  const wanted = listDates(MIN_START_DATE, maxDate).filter((d) => !have.has(d))
  const monthCache = new Map()
  let changed = false
  for (const date of wanted) {
    try {
      const raw = await fetchJson(priceUrl(zone, date))
      if (!isValidPriceResponse(raw)) throw new Error('ugyldig respons')
      const month = date.slice(0, 7)
      const file = monthCache.get(month) ?? (await readJson(path.join(dataDir, zone, `${month}.json`)))
      const merged = mergeDateIntoMonth(file, zone, date, raw)
      await writeJson(path.join(dataDir, zone, `${month}.json`), merged) // først filen …
      monthCache.set(month, merged)
      have.add(date) // … deretter manifestet
      changed = true
    } catch (err) {
      log(`${zone} ${date}: hoppet over (${err.message})`)
    }
    await sleep(PAUSE_MS)
  }
  return { manifest: buildZoneManifest(have), changed }
}

// ---------- Vær ----------
function parseWeather(json) {
  const h = json?.hourly
  if (!h?.time) return []
  return h.time.map((t, i) => [t, h.temperature_2m?.[i] ?? null, h.wind_speed_10m?.[i] ?? null, h.weather_code?.[i] ?? null])
}

/** Archive-API har 2–5 dagers forsinkelse; forecast-API dekker de siste dagene og frem til i morgen. */
export async function fetchWeather({ zone, start, end, today, fetchJson }) {
  const [lat, lon] = COORDS[zone]
  const hourly = 'temperature_2m,wind_speed_10m,weather_code'
  const query = (s, e) => `latitude=${lat}&longitude=${lon}&hourly=${hourly}&wind_speed_unit=ms&timezone=Europe%2FOslo&start_date=${s}&end_date=${e}`
  const archiveEnd = addDays(today, -6)
  const rows = []
  if (start <= archiveEnd) {
    const e = end < archiveEnd ? end : archiveEnd
    rows.push(...parseWeather(await fetchJson(`https://archive-api.open-meteo.com/v1/archive?${query(start, e)}`)))
  }
  const fStart = start > addDays(archiveEnd, 1) ? start : addDays(archiveEnd, 1)
  if (fStart <= end) {
    rows.push(...parseWeather(await fetchJson(`https://api.open-meteo.com/v1/forecast?${query(fStart, end)}`)))
  }
  return rows
}

export async function syncZoneWeather({ zone, dataDir, from, to, today, fetchJson, log }) {
  try {
    const rows = await fetchWeather({ zone, start: from, end: to, today, fetchJson })
    for (const month of new Set(rows.map((r) => r[0].slice(0, 7)))) {
      const file = path.join(dataDir, zone, `${month}.json`)
      await writeJson(file, mergeWeatherIntoMonth(await readJson(file), zone, month, rows))
    }
  } catch (err) {
    log(`${zone} vær: hoppet over (${err.message})`)
  }
}

// ---------- Hovedløp ----------
export async function runSync({
  dataDir = path.join(root, 'public', 'data'),
  now = new Date(),
  fetchJson = defaultFetchJson,
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  log = console.log,
  withWeather = true,
} = {}) {
  const manifestPath = path.join(dataDir, 'manifest.json')
  const manifest = (await readJson(manifestPath)) ?? { updatedAt: now.toISOString(), zones: {} }
  const maxDate = getMaxSyncDate(now)
  const today = osloNow(now).date
  const zones = { ...manifest.zones }
  let changed = false
  for (const zone of ZONES) {
    const res = await syncZonePrices({ zone, dataDir, zoneManifest: zones[zone], maxDate, fetchJson, sleep, log })
    if (res.manifest) zones[zone] = res.manifest
    changed ||= res.changed
    if (withWeather && zones[zone]) {
      const from = addDays(today, -1) < zones[zone].to ? addDays(today, -1) : zones[zone].to
      await syncZoneWeather({ zone, dataDir, from: from < MIN_START_DATE ? MIN_START_DATE : from, to: addDays(today, 1), today, fetchJson, log })
    }
  }
  if (changed) await writeJson(manifestPath, { updatedAt: now.toISOString(), zones })
  return { changed, zones }
}

async function main() {
  try {
    const { changed } = await runSync()
    console.log(changed ? 'Manifest oppdatert.' : 'Ingen nye priser.')
  } catch (err) {
    console.error('Sync feilet, men avslutter rent:', err)
  }
  process.exitCode = 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
