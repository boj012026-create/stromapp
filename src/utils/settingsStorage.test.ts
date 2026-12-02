import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS, SETTINGS_KEY } from '../config/powerConfig'
import { loadSettings, mergeSettings, saveSettings } from './settingsStorage'

function fakeStorage(initial?: string) {
  const data = new Map<string, string>(initial ? [[SETTINGS_KEY, initial]] : [])
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
}

describe('settingsStorage', () => {
  it('fletter gamle lagrede innstillinger med nye felt', () => {
    const old = JSON.stringify({ zone: 'NO1', options: { gridDayOre: 41 } })
    const s = loadSettings(fakeStorage(old))
    expect(s.zone).toBe('NO1')
    expect(s.options.gridDayOre).toBe(41)
    expect(s.options.markupOre).toBe(DEFAULT_OPTIONS.markupOre)
    expect(s.weather.temperature).toBe(false)
    expect(s.unit).toBe('kr')
    expect(s.theme).toBeNull()
  })

  it('faller tilbake til defaults ved ugyldig JSON eller manglende lager', () => {
    expect(loadSettings(fakeStorage('{kaputt')).options).toEqual(DEFAULT_OPTIONS)
    expect(loadSettings(undefined).zone).toBe('NO5')
    expect(mergeSettings(null).options).toEqual(DEFAULT_OPTIONS)
  })

  it('lagrer og leser tilbake', () => {
    const st = fakeStorage()
    saveSettings(st, mergeSettings({ zone: 'NO3' }))
    expect(loadSettings(st).zone).toBe('NO3')
  })
})
