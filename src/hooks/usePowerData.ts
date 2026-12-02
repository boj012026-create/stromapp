import { useEffect, useState } from 'react'
import type { Manifest, Zone } from '../types/priceConfig'
import { fetchManifest, fetchPeriodData, type PeriodData } from '../services/periodPriceService'

export type Loadable<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; value: T }

function useLoad<T>(load: () => Promise<T>, deps: unknown[]): Loadable<T> {
  const [state, setState] = useState<Loadable<T>>({ status: 'loading' })
  useEffect(() => {
    let cancelled = false
    setState({ status: 'loading' })
    load().then(
      (value) => !cancelled && setState({ status: 'ready', value }),
      (e: unknown) => !cancelled && setState({ status: 'error', message: e instanceof Error ? e.message : String(e) }),
    )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}

export const useManifest = (): Loadable<Manifest> => useLoad(fetchManifest, [])

export function usePeriodData(zone: Zone, from: string, to: string, manifest: Manifest): Loadable<PeriodData> {
  return useLoad(() => fetchPeriodData(zone, from, to, manifest), [zone, from, to, manifest])
}
