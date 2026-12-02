import { useMemo } from 'react'
import { Area, CartesianGrid, ComposedChart, Legend, Line, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts'
import { useIsMobile } from '../hooks/useIsMobile'
import type { ChartPoint, PriceUnit, WeatherOptions } from '../types/priceConfig'
import { pickTicks } from '../utils/chartTicks'
import { formatAxisPrice, formatTick } from '../utils/format'
import { ChartTooltip } from './ChartTooltip'
import { makeIconDot } from './chartIcons'
import { CHART_MARGIN, GRID_COLOR, LEFT_AXIS_WIDTH, RIGHT_AXIS_WIDTH, SYNC_ID, TICK_STYLE } from './chartShared'
import { WindPanel } from './WindPanel'

interface Props {
  data: ChartPoint[]
  daily: boolean
  spanDays: number
  weather: WeatherOptions
  nowMs: number
  showSpot: boolean
  unit: PriceUnit
  width: number
}

const legendText = (value: string) => <span style={{ color: 'var(--color-ink)', fontSize: 12 }}>{value}</span>

export function PowerStepChart({ data, daily, spanDays, weather, nowMs, showSpot, unit, width }: Props) {
  const mobile = useIsMobile()
  const ticks = useMemo(() => pickTicks(data, daily, spanDays), [data, daily, spanDays])
  const showTemp = weather.temperature
  const showIcons = weather.icons && !daily && spanDays <= 1
  const tempAxisOn = showTemp || showIcons
  const iconDot = useMemo(() => makeIconDot(mobile ? 3 : 2, data.length - 1), [mobile, data.length])
  const headroom = showIcons ? 1.25 : 1.06 // plass til ikonraden øverst
  const nowInRange = data.length > 1 && nowMs >= data[0].ms && nowMs <= data[data.length - 1].ms

  return (
    <div>
      <ComposedChart width={width} height={340} data={data} syncId={SYNC_ID} margin={CHART_MARGIN}>
        <defs>
          <linearGradient id="realFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.25} />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID_COLOR} strokeOpacity={0.5} vertical={false} />
        <XAxis dataKey="ms" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tick={TICK_STYLE}
          tickFormatter={(ms: number) => formatTick(ms, daily, spanDays)} stroke={GRID_COLOR} />
        <YAxis yAxisId="price" width={LEFT_AXIS_WIDTH} tick={TICK_STYLE} tickLine={false} axisLine={false}
          domain={[(min: number) => Math.min(0, min), (max: number) => max * headroom]}
          tickFormatter={(v: number) => formatAxisPrice(v, unit)} />
        <YAxis yAxisId="temp" orientation="right" width={RIGHT_AXIS_WIDTH} tick={tempAxisOn ? TICK_STYLE : false}
          tickLine={false} axisLine={false} unit={tempAxisOn ? '°' : ''}
          domain={['dataMin - 1', showIcons ? 'dataMax + 4' : 'dataMax + 1']} />
        <YAxis yAxisId="icons" hide domain={[0, 1]} />
        <Legend verticalAlign="top" align="left" height={28} iconType="plainline" formatter={legendText} />
        <Tooltip content={<ChartTooltip daily={daily} unit={unit} showSpot={showSpot} showTemp={showTemp} showWind={weather.wind} />} />
        {showSpot && (
          <Line yAxisId="price" dataKey="spot" name="Spotpris" type="stepAfter" stroke="var(--color-spot)"
            strokeWidth={1.5} strokeDasharray="4 3" dot={false} isAnimationActive={false} />
        )}
        <Area yAxisId="price" dataKey="real" type="stepAfter" stroke="none" fill="url(#realFill)" legendType="none"
          activeDot={false} isAnimationActive={false} />
        <Line yAxisId="price" dataKey="real" name="Reell pris" type="stepAfter" stroke="var(--color-accent)"
          strokeWidth={2.5} dot={false} isAnimationActive={false} />
        {tempAxisOn && (
          <Line yAxisId="temp" dataKey="temp" name="Temperatur" type="monotone" stroke="var(--color-temp)"
            strokeOpacity={showTemp ? 1 : 0} strokeWidth={1.75} dot={false} activeDot={false}
            legendType={showTemp ? 'plainline' : 'none'} isAnimationActive={false} connectNulls />
        )}
        {showIcons && (
          <Line yAxisId="icons" dataKey={() => 1} stroke="none" dot={iconDot} activeDot={false} legendType="none"
            isAnimationActive={false} />
        )}
        {nowInRange && (
          <ReferenceLine yAxisId="price" x={nowMs} stroke="var(--color-ink)" strokeDasharray="2 4"
            label={{ value: 'Nå', position: 'insideBottomRight', fill: 'var(--color-ink)', fontSize: 12 }} />
        )}
      </ComposedChart>
      {weather.wind && <WindPanel data={data} ticks={ticks} width={width} />}
    </div>
  )
}
