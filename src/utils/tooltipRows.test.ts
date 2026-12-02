import { describe, expect, it } from 'vitest'
import type { ChartPoint } from '../types/priceConfig'
import { buildTooltipRows } from './tooltipRows'

const point: ChartPoint = { time: '', ms: 0, real: 0.66, spot: 0.35, saving: 0, temp: 5.9, wind: 6.2, code: 3 }
const all = { unit: 'kr' as const, showSpot: true, showTemp: true, showWind: true }

describe('buildTooltipRows', () => {
  it('slår sammen pris, spot, temperatur og vind', () => {
    const rows = buildTooltipRows(point, all)
    expect(rows.map((r) => `${r.label}: ${r.value}`)).toEqual([
      'Reell pris: 0,66 kr/kWh',
      'Spotpris: 0,35 kr/kWh',
      'Temperatur: 5,9 °C',
      'Vind: 6,2 m/s',
    ])
  })

  it('følger valgt enhet og skjuler avslåtte serier', () => {
    const rows = buildTooltipRows(point, { unit: 'ore', showSpot: false, showTemp: false, showWind: true })
    expect(rows.map((r) => r.key)).toEqual(['real', 'wind'])
    expect(rows[0].value).toBe('66,0 øre/kWh')
  })

  it('hopper over vær som mangler', () => {
    const rows = buildTooltipRows({ ...point, temp: null, wind: null }, all)
    expect(rows.map((r) => r.key)).toEqual(['real', 'spot'])
  })
})
