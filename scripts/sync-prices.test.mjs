import { mkdtemp, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  buildZoneManifest,
  coveredDates,
  getMaxSyncDate,
  isValidPriceResponse,
  mergeDateIntoMonth,
  runSync,
} from './sync-prices.mjs'

const hours = (date, n = 24, nok = 1) =>
  Array.from({ length: n }, (_, h) => ({
    NOK_per_kWh: nok,
    time_start: `${date}T${String(h).padStart(2, '0')}:00:00+01:00`,
  }))

describe('isValidPriceResponse', () => {
  it('avviser ikke-array, for få elementer og manglende NOK_per_kWh', () => {
    expect(isValidPriceResponse({})).toBe(false)
    expect(isValidPriceResponse(hours('2026-12-01', 22))).toBe(false)
    expect(isValidPriceResponse([...hours('2026-12-01', 23), { time_start: 'x' }])).toBe(false)
    expect(isValidPriceResponse(hours('2026-12-01', 23))).toBe(true)
    expect(isValidPriceResponse(hours('2026-12-01', 96))).toBe(true)
  })
})

describe('getMaxSyncDate', () => {
  it('gir i dag før 13:00 og i morgen fra 13:00 (Oslo)', () => {
    expect(getMaxSyncDate(new Date('2026-12-01T11:59:00Z'))).toBe('2026-12-01') // 12:59
    expect(getMaxSyncDate(new Date('2026-12-01T12:00:00Z'))).toBe('2026-12-02') // 13:00
    expect(getMaxSyncDate(new Date('2026-07-01T10:59:00Z'))).toBe('2026-07-01') // 12:59 sommertid
    expect(getMaxSyncDate(new Date('2026-07-01T11:00:00Z'))).toBe('2026-07-02') // 13:00 sommertid
  })
})

describe('mergeDateIntoMonth', () => {
  it('er idempotent og fletter uten duplikater', () => {
    const once = mergeDateIntoMonth(null, 'NO5', '2026-12-01', hours('2026-12-01'))
    const twice = mergeDateIntoMonth(once, 'NO5', '2026-12-01', hours('2026-12-01'))
    expect(twice).toEqual(once)
    const two = mergeDateIntoMonth(twice, 'NO5', '2026-12-02', hours('2026-12-02', 24, 2))
    expect(two.rows).toHaveLength(48)
    expect(two.rows[24][1]).toBe(2)
  })
})

describe('manifest', () => {
  it('beregner intervall og hull', () => {
    const m = buildZoneManifest(new Set(['2026-01-01', '2026-01-02', '2026-01-04']))
    expect(m).toEqual({ from: '2026-01-01', to: '2026-01-04', missing: ['2026-01-03'] })
    expect(coveredDates(m).has('2026-01-03')).toBe(false)
  })
})

describe('runSync', () => {
  const now = new Date('2026-01-03T10:00:00Z') // 11:00 Oslo → maks dato = 2026-01-03

  it('oppdaterer manifest og hopper pent over 404/500 uten å krasje', async () => {
    const dataDir = await mkdtemp(path.join(os.tmpdir(), 'sync-'))
    const fetchJson = async (url) => {
      if (url.includes('01-02_')) throw new Error('HTTP 500')
      if (url.includes('01-03_')) throw new Error('HTTP 404')
      return hours('2026-01-01')
    }
    const logs = []
    const res = await runSync({ dataDir, now, fetchJson, sleep: async () => {}, log: (m) => logs.push(m), withWeather: false })
    expect(res.changed).toBe(true)
    const manifest = JSON.parse(await readFile(path.join(dataDir, 'manifest.json'), 'utf8'))
    expect(manifest.zones.NO5).toEqual({ from: '2026-01-01', to: '2026-01-01', missing: [] })
    expect(logs.some((l) => l.includes('404'))).toBe(true)
    const month = JSON.parse(await readFile(path.join(dataDir, 'NO5', '2026-01.json'), 'utf8'))
    expect(month.rows).toHaveLength(24)
  })

  it('henter ingenting nytt ved gjentatt kjøring (idempotens)', async () => {
    const dataDir = await mkdtemp(path.join(os.tmpdir(), 'sync-'))
    const calls = []
    const fetchJson = async (url) => {
      calls.push(url)
      const date = url.match(/(\d{2})-(\d{2})_/)
      return hours(`2026-${date[1]}-${date[2]}`)
    }
    const opts = { dataDir, now, fetchJson, sleep: async () => {}, log: () => {}, withWeather: false }
    await runSync(opts)
    const first = calls.length
    expect(first).toBe(3 * 5) // 3 datoer × 5 soner
    const res = await runSync(opts)
    expect(calls.length).toBe(first)
    expect(res.changed).toBe(false)
    const month = JSON.parse(await readFile(path.join(dataDir, 'NO1', '2026-01.json'), 'utf8'))
    expect(month.rows).toHaveLength(72)
  })

  it('fyller hull senere uten duplikater', async () => {
    const dataDir = await mkdtemp(path.join(os.tmpdir(), 'sync-'))
    let fail = true
    const fetchJson = async (url) => {
      if (fail && url.includes('01-02_')) throw new Error('HTTP 500')
      const d = url.match(/(\d{2})-(\d{2})_/)
      return hours(`2026-${d[1]}-${d[2]}`)
    }
    const opts = { dataDir, now, fetchJson, sleep: async () => {}, log: () => {}, withWeather: false }
    await runSync(opts)
    fail = false
    await runSync(opts)
    const manifest = JSON.parse(await readFile(path.join(dataDir, 'manifest.json'), 'utf8'))
    expect(manifest.zones.NO5).toEqual({ from: '2026-01-01', to: '2026-01-03', missing: [] })
  })
})
