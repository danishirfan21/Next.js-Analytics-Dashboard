'use client'

import { useState } from 'react'
import { useReducedMotion } from './AnimatedValue'
import ChartCanvas from './ChartCanvas'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { TrendPoint } from '@/types/analytics'
import { formatCount, formatDuration, formatPercent } from '@/lib/reportFormatting'

type Series = { key: 'pageViews' | 'visitors' | 'bounceRate' | 'avgSessionDuration' | 'conversions'; name: string; color: string }
const formatValue = (key: Series['key'], value: number | null) => value === null ? '—' : key === 'bounceRate' ? formatPercent(value) : key === 'avgSessionDuration' ? formatDuration(value) : formatCount(value)

export default function InteractiveTrendChart({ data, series, height = 255 }: { data: TrendPoint[]; series: Series[]; height?: number }) {
  const reduced = useReducedMotion()
  const [hidden, setHidden] = useState<string[]>([])
  const [pinned, setPinned] = useState<number | null>(null)
  const enabled = series.filter(item => !hidden.includes(item.key))
  const visible = enabled.length ? enabled : series
  const selected = pinned === null ? null : data[pinned]
  const toggle = (key: string) => setHidden(current => current.includes(key) ? current.filter(k => k !== key) : visible.length > 1 ? [...current, key] : current)
  return <>
    <div className="trend-legend" aria-label="Chart series">{series.map(item => <button type="button" key={item.key} aria-pressed={visible.some(s => s.key === item.key)} onClick={() => toggle(item.key)}><span aria-hidden="true" style={{ color: item.color }}>━</span> {item.name}</button>)}</div>
    <ChartCanvas height={height}>
      <ResponsiveContainer>
        <LineChart data={data} onClick={state => {
          if (typeof state.activeTooltipIndex === 'number') setPinned(state.activeTooltipIndex)
        }}>
          <CartesianGrid stroke="#593F50" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: '#E6DFE4', fontSize: 12 }} axisLine={{ stroke: '#7A6172' }} tickLine={false} minTickGap={36} />
          <YAxis tick={{ fill: '#E6DFE4', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => formatValue(visible[0].key, v)} />
          <Tooltip content={({ active, label, payload }) => active && payload?.length ? <div className="trend-tooltip">
            <strong>{label}</strong>
            {visible.map(item => <div key={item.key}>{item.name} · {formatValue(item.key, typeof payload.find(p => p.dataKey === item.key)?.value === 'number' ? Number(payload.find(p => p.dataKey === item.key)?.value) : null)}</div>)}
          </div> : null} />
          {visible.map(item => <Line isAnimationActive={!reduced} animationDuration={650} key={item.key} type="monotone" dataKey={item.key} name={item.name} stroke={item.color} strokeWidth={2.5} dot={data.length === 1} activeDot={{ r: 5 }} connectNulls={false} />)}
        </LineChart>
      </ResponsiveContainer>
    </ChartCanvas>
    {series.length === 1 && <span className="sr-only">One series is displayed.</span>}
    {selected && <div className="trend-readout" role="status" aria-label="Pinned chart value">
      <div><strong>{selected.label}</strong>{visible.map(item => <span key={item.key}> · {item.name}: {formatValue(item.key, selected[item.key])}</span>)}</div>
      <button type="button" onClick={() => setPinned(null)}>Unpin</button>
    </div>}
    {data.length > 0 && <div className="trend-pin-control"><button type="button" onClick={() => setPinned(pinned === null ? 0 : (pinned + 1) % data.length)}>Inspect {pinned === null ? 'first' : 'next'} point</button></div>}
  </>
}
