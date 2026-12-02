import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS } from '../config/powerConfig'
import { buildPeriodView } from './periodPriceService'

const opts = { ...DEFAULT_OPTIONS, includeConsumptionTax: false, includeEnova: false, includeGridFee: false, includeVat: false }
const rows: [string, number][] = Array.from({ length: 24 }, (_, h) => [
  `2026-12-01T${String(h).padStart(2, '0')}:00:00+01:00`,
  h === 23 ? 10 : 1,
])

describe('buildPeriodView', () => {
  it('regner nøkkeltall uten sluttpunktet og finner nåværende time', () => {
    const view = buildPeriodView({ rows, weather: [] }, 'NO5', opts, '2026-12-01', '2026-12-01', Date.parse('2026-12-01T10:30:00Z'))
    expect(view.chartData).toHaveLength(25)
    expect(view.kpis.avg).toBeCloseTo(33 / 24, 10)
    expect(view.kpis.max).toEqual({ value: 10, ms: Date.parse('2026-12-01T22:00:00Z') })
    expect(view.kpis.min.ms).toBe(Date.parse('2026-11-30T23:00:00Z'))
    expect(view.current?.time).toBe('2026-12-01T11:00:00+01:00')
    expect(view.daily).toBe(false)
  })

  it('bruker dagssnitt over 7 dager', () => {
    const view = buildPeriodView({ rows, weather: [] }, 'NO5', opts, '2026-12-01', '2026-12-08', 0)
    expect(view.daily).toBe(true)
    expect(view.chartData).toHaveLength(2)
  })
})
