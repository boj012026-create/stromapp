import { describe, expect, it } from 'vitest'
import type { ChartPoint } from '../types/priceConfig'
import { pickTicks, windScale } from './chartTicks'

const pt = (time: string, ms: number): ChartPoint => ({ time, ms, real: 1, spot: 1, saving: 0, temp: null, wind: null, code: null })

describe('pickTicks', () => {
  const hours = Array.from({ length: 24 }, (_, h) => pt(`2026-12-01T${String(h).padStart(2, '0')}:00:00+01:00`, h))

  it('velger hver 3. time for ett døgn', () => {
    expect(pickTicks(hours, false, 1)).toEqual([0, 3, 6, 9, 12, 15, 18, 21])
  })

  it('velger midnatt for flerdagersperioder og tynner ut', () => {
    const days = Array.from({ length: 20 }, (_, i) => pt(`2026-12-${String(i + 1).padStart(2, '0')}T00:00:00+01:00`, i))
    expect(pickTicks(days, false, 20).length).toBeLessThanOrEqual(8)
  })

  it('tynner dagssnitt til maks 8 ticks', () => {
    const days = Array.from({ length: 30 }, (_, i) => pt(`2026-12-01T00:00:00`, i))
    expect(pickTicks(days, true, 30).length).toBeLessThanOrEqual(8)
  })
})

describe('windScale', () => {
  it('gir runde trinn og minst to trinn', () => {
    expect(windScale(8.9)).toEqual({ max: 9, ticks: [0, 3, 6, 9] })
    expect(windScale(0)).toEqual({ max: 6, ticks: [0, 3, 6] })
    expect(windScale(15)).toEqual({ max: 18, ticks: [0, 6, 12, 18] })
    expect(windScale(31).ticks.at(-1)).toBe(40)
  })
})
