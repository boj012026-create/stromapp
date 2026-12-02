import { useMemo } from 'react'
import { ComposedChart, Line, Tooltip, XAxis, YAxis } from 'recharts'
import type { ChartPoint } from '../types/priceConfig'
import { windScale } from '../utils/chartTicks'
import { CHART_MARGIN, LEFT_AXIS_WIDTH, RIGHT_AXIS_WIDTH, SYNC_ID, TICK_STYLE } from './chartShared'

interface Props {
  data: ChartPoint[]
  ticks: number[]
  width: number
}

const renderNothing = () => null // verdiene vises i hovedgrafens tooltip; Tooltip beholdes for synkronisert hårkors

export function WindPanel({ data, ticks, width }: Props) {
  const scale = useMemo(() => windScale(Math.max(0, ...data.map((p) => p.wind ?? 0))), [data])
  return (
    <div>
      <p className="text-xs font-medium text-muted" style={{ marginLeft: LEFT_AXIS_WIDTH }}>Vind (m/s)</p>
      <ComposedChart width={width} height={100} data={data} syncId={SYNC_ID} margin={CHART_MARGIN}>
        <XAxis dataKey="ms" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} hide />
        <YAxis width={LEFT_AXIS_WIDTH} tick={TICK_STYLE} tickLine={false} axisLine={false}
          domain={[0, scale.max]} ticks={scale.ticks} />
        <YAxis yAxisId="spacer" orientation="right" width={RIGHT_AXIS_WIDTH} tick={false} axisLine={false} tickLine={false} />
        <Tooltip content={renderNothing} />
        <Line dataKey="wind" type="stepAfter" stroke="var(--color-wind)" strokeWidth={2} dot={false}
          isAnimationActive={false} name="Vind" />
      </ComposedChart>
    </div>
  )
}
