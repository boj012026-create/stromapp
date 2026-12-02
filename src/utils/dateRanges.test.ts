import { describe, expect, it } from 'vitest'
import { isSameRange, quickRanges } from './dateRanges'

describe('quickRanges', () => {
  it('gir i dag, i morgen og siste 7 dager når morgendagen er synkronisert', () => {
    const r = quickRanges('2026-12-01', '2026-01-01', '2026-12-02')
    expect(r.today).toEqual(['2026-12-01', '2026-12-01'])
    expect(r.tomorrow).toEqual(['2026-12-02', '2026-12-02'])
    expect(r.last7).toEqual(['2026-11-25', '2026-12-01'])
  })

  it('stenger «I morgen» til filen finnes', () => {
    expect(quickRanges('2026-12-01', '2026-01-01', '2026-12-01').tomorrow).toBeNull()
  })

  it('respekterer bunngrensen', () => {
    expect(quickRanges('2026-01-03', '2026-01-01', '2026-01-03').last7).toEqual(['2026-01-01', '2026-01-03'])
  })

  it('markerer aktiv hurtigknapp bare ved nøyaktig treff', () => {
    const r = quickRanges('2026-12-01', '2026-01-01', '2026-12-02')
    expect(isSameRange(r.today, '2026-12-01', '2026-12-01')).toBe(true)
    expect(isSameRange(r.today, '2026-12-01', '2026-12-02')).toBe(false)
    expect(isSameRange(null, '2026-12-01', '2026-12-01')).toBe(false)
  })
})
