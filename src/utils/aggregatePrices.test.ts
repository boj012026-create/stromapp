import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS } from '../config/powerConfig'
import type { PriceOptions, PriceRow } from '../types/priceConfig'
import {
  addSyntheticEnd,
  buildSeries,
  groupToHourly,
  seriesEndMs,
} from './aggregatePrices'
import { computeKpis } from './kpis'

const BARE: PriceOptions = {
  ...DEFAULT_OPTIONS,
  includeConsumptionTax: false,
  includeEnova: false,
  includeGridFee: false,
  includeVat: false,
}

function quarterRows(date: string, offset: string, hours: number, price: (h: number) => number): PriceRow[] {
  const rows: PriceRow[] = []
  for (let h = 0; h < hours; h++) {
    for (const q of ['00', '15', '30', '45']) {
      const hh = String(h).padStart(2, '0')
      rows.push([`${date}T${hh}:${q}:00${offset}`, price(h)])
    }
  }
  return rows
}

describe('groupToHourly', () => {
  it('grupperer 96 kvartalspriser ned til 24 timesnitt', () => {
    const rows = quarterRows('2026-12-01', '+01:00', 24, (h) => h)
    rows[0][1] = 4 // snitt time 0 = (4+0+0+0)/4
    const hourly = groupToHourly(rows)
    expect(hourly).toHaveLength(24)
    expect(hourly[0].nok).toBeCloseTo(1, 10)
    expect(hourly[5].nok).toBeCloseTo(5, 10)
  })

  it('beholder dobbel 02:00 ved overgang til vintertid (25 timer)', () => {
    const rows: PriceRow[] = [
      ['2026-10-25T02:00:00+02:00', 1],
      ['2026-10-25T02:00:00+01:00', 2],
    ]
    expect(groupToHourly(rows).map((h) => h.nok)).toEqual([1, 2])
  })
})

describe('buildSeries', () => {
  const rows: PriceRow[] = [
    ['2026-12-02T10:00:00+01:00', 0.5],
    ['2026-12-02T11:00:00+01:00', 1.77],
  ]

  it('regner reell timepris før dagssnitt (strømstøtte time for time)', () => {
    const [day] = buildSeries(rows, [], 'NO5', { ...BARE, support: 'stromstotte' }, true)
    expect(day.real).toBeCloseTo((0.5 + 0.87) / 2, 10) // ikke 0.8065 (støtte på snittet)
    expect(day.time).toBe('2026-12-02T00:00:00')
  })

  it('fletter vær på lokal time og snitter temperatur per dag', () => {
    const wx: [string, number, number, number][] = [
      ['2026-12-02T10:00', 2, 5, 3],
      ['2026-12-02T11:00', 4, 7, 3],
    ]
    const hourly = buildSeries(rows, wx, 'NO5', BARE, false)
    expect(hourly.map((p) => p.temp)).toEqual([2, 4])
    expect(buildSeries(rows, wx, 'NO5', BARE, true)[0].temp).toBe(3)
  })
})

describe('støtte/besparelse', () => {
  const rows: PriceRow[] = [['2026-12-02T10:00:00+01:00', 1.77]]

  it('beregner besparelse per kWh inkl. mva, og 0 uten støtte', () => {
    const none = buildSeries(rows, [], 'NO5', { ...BARE, includeVat: true }, false)[0]
    expect(none.saving).toBeCloseTo(0, 10)
    const stotte = buildSeries(rows, [], 'NO5', { ...BARE, includeVat: true, support: 'stromstotte' }, false)[0]
    expect(stotte.saving).toBeCloseTo(0.9 * 1.25, 10)
  })

  it('gir negativ besparelse når Norgespris er dyrere enn spot, og bruker 0 % mva i NO4', () => {
    const p = buildSeries([['2026-12-02T10:00:00+01:00', 0.2]], [], 'NO4', { ...BARE, includeVat: true, support: 'norgespris' }, false)[0]
    expect(p.saving).toBeCloseTo(-0.2, 10)
  })
})

describe('nøkkeltall og syntetisk sluttpunkt', () => {
  it('beregner snitt/min/maks før sluttpunktet slik at siste time ikke teller dobbelt', () => {
    const rows = quarterRows('2026-12-01', '+01:00', 24, (h) => (h === 23 ? 10 : 1))
    const series = buildSeries(rows, [], 'NO5', BARE, false)
    const stats = computeKpis(series)
    expect(stats.avg).toBeCloseTo((23 + 10) / 24, 10)
    expect(stats.max.value).toBe(10)
    expect(stats.min.value).toBe(1)

    const end = seriesEndMs(series, false)
    const withEnd = addSyntheticEnd(series, end)
    expect(withEnd).toHaveLength(25)
    expect(withEnd[24].real).toBe(withEnd[23].real)
    expect(withEnd[24].ms - withEnd[23].ms).toBe(3_600_000)
    expect(series).toHaveLength(24) // original er uendret
  })

  it('dagssnitt slutter ved neste midnatt', () => {
    const series = buildSeries(
      [['2026-12-01T10:00:00+01:00', 1]], [], 'NO5', BARE, true)
    expect(new Date(seriesEndMs(series, true)).toISOString()).toBe('2026-12-01T23:00:00.000Z')
  })
})
