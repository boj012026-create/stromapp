import type { ChartPoint } from '../types/priceConfig'
import { formatTooltipLabel } from '../utils/format'
import { buildTooltipRows, type TooltipFlags } from '../utils/tooltipRows'

interface Props extends TooltipFlags {
  daily: boolean
  /** Injiseres av Recharts. */
  active?: boolean
  payload?: ReadonlyArray<{ payload?: ChartPoint }>
}

/** Én samlet tooltip for hovedgrafen: pris, spot, temperatur og vind for samme tidspunkt. */
export function ChartTooltip({ active, payload, daily, ...flags }: Props) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-md">
      <p className="mb-1 font-medium">{formatTooltipLabel(point.ms, daily)}</p>
      <ul className="flex flex-col gap-0.5">
        {buildTooltipRows(point, flags).map((row) => (
          <li key={row.key} className="flex items-baseline justify-between gap-4 tabular-nums">
            <span style={{ color: row.color }}>{row.label}</span>
            <span>{row.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
