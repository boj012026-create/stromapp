import { describe, expect, it } from 'vitest'
import type { ChartPoint } from '../types/priceConfig'
import { computeKpis } from './kpis'

const pt = (ms: number, real: number, saving = 0): ChartPoint => ({
  time: '', ms, real, spot: real, saving, temp: null, wind: null, code: null,
})

describe('computeKpis', () => {
  it('finner snitt, laveste og høyeste med tidspunkt', () => {
    const k = computeKpis([pt(1, 0.5), pt(2, 0.2), pt(3, 0.9), pt(4, 0.5)])
    expect(k.avg).toBeCloseTo(0.525, 10)
    expect(k.min).toEqual({ value: 0.2, ms: 2 })
    expect(k.max).toEqual({ value: 0.9, ms: 3 })
  })

  it('velger første tidspunkt ved likhet', () => {
    const k = computeKpis([pt(1, 0.3), pt(2, 0.3)])
    expect(k.min.ms).toBe(1)
    expect(k.max.ms).toBe(1)
  })

  it('regner snitt besparelse, også når den er negativ', () => {
    expect(computeKpis([pt(1, 1, 0.4), pt(2, 1, 0.2)]).avgSaving).toBeCloseTo(0.3, 10)
    expect(computeKpis([pt(1, 1, -0.2), pt(2, 1, 0)]).avgSaving).toBeCloseTo(-0.1, 10)
  })

  it('gir nuller for tom serie', () => {
    expect(computeKpis([])).toEqual({ avg: 0, min: { value: 0, ms: 0 }, max: { value: 0, ms: 0 }, avgSaving: 0 })
  })
})
