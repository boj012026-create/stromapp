import type { PriceUnit, Theme } from '../types/priceConfig'
import { SegmentedControl } from './ui/SegmentedControl'

interface Props {
  unit: PriceUnit
  onUnitChange: (unit: PriceUnit) => void
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

const UNITS = [
  { value: 'kr' as const, label: 'kr/kWh' },
  { value: 'ore' as const, label: 'øre/kWh' },
]
const THEMES = [
  { value: 'light' as const, label: 'Lys' },
  { value: 'dark' as const, label: 'Mørk' },
]

export function AppHeader({ unit, onUnitChange, theme, onThemeChange }: Props) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h1 className="text-lg font-semibold">Reell strømpris time for time</h1>
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl label="Prisenhet" value={unit} options={UNITS} onChange={onUnitChange} />
          <SegmentedControl label="Fargetema" value={theme} options={THEMES} onChange={onThemeChange} />
        </div>
      </div>
    </header>
  )
}
