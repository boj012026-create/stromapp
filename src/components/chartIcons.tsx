import type { ChartPoint } from '../types/priceConfig'
import { weatherIcon } from '../utils/format'

interface DotProps {
  cx?: number
  cy?: number
  index?: number
  payload?: ChartPoint
}

const CHIP_RADIUS = 13

/** Dot-renderer for en fast ikonrad øverst i grafen. Hopper over syntetisk sluttpunkt og punkter mellom steg. */
export function makeIconDot(step: number, lastIndex: number) {
  return function IconDot({ cx, cy, index = 0, payload }: DotProps) {
    const icon = weatherIcon(payload?.code ?? null)
    if (cx === undefined || cy === undefined || !icon || index % step !== 0 || index >= lastIndex) {
      return <g key={index} />
    }
    const y = cy + CHIP_RADIUS + 4
    return (
      <g key={index}>
        <circle cx={cx} cy={y} r={CHIP_RADIUS} fill="var(--color-surface)" stroke="var(--color-line)" />
        <text x={cx} y={y + 5} textAnchor="middle" fontSize={15}>{icon}</text>
      </g>
    )
  }
}
