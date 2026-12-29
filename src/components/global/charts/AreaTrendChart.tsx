import { useId, useState, type MouseEvent } from 'react'
import { useElementWidth } from '../../../hooks/useElementWidth'
import { axisTicks, pickLabelIndexes } from './chartScale'

export type ChartPoint = {
  label: string
  value: number
}

type AreaTrendChartProps = {
  data: ChartPoint[]
  /** Y axis ticks, e.g. 3000000 -> "Rp3jt" */
  formatAxis: (value: number) => string
  /** Tooltip value, e.g. 3000000 -> "Rp 3.000.000" */
  formatValue: (value: number) => string
  /** Spoken summary for screen readers */
  ariaLabel: string
  height?: number
  color?: string
}

const PAD = { top: 8, right: 8, bottom: 24, left: 60 }

/** Builds a smooth line through the points without overshooting them (monotone cubic) */
function smoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return points.length ? `M${points[0].x},${points[0].y}` : ''
  const slopes = points.slice(0, -1).map((p, i) => (points[i + 1].y - p.y) / (points[i + 1].x - p.x))
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0]
    if (i === points.length - 1) return slopes[slopes.length - 1]
    const [a, b] = [slopes[i - 1], slopes[i]]
    return a * b <= 0 ? 0 : (a + b) / 2
  })
  let d = `M${points[0].x},${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const [p, q] = [points[i], points[i + 1]]
    const dx = (q.x - p.x) / 3
    d += ` C${p.x + dx},${p.y + tangents[i] * dx} ${q.x - dx},${q.y - tangents[i + 1] * dx} ${q.x},${q.y}`
  }
  return d
}

/** One series over time: a 2px line over a soft fill, with a crosshair tooltip on hover */
export default function AreaTrendChart({
  data,
  formatAxis,
  formatValue,
  ariaLabel,
  height = 190,
  color = '#4e5bd6',
}: AreaTrendChartProps) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>()
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const gradientId = useId()

  const plotWidth = Math.max(0, width - PAD.left - PAD.right)
  const plotHeight = height - PAD.top - PAD.bottom
  const ticks = axisTicks(data.map((d) => d.value))
  const [bottom, top] = [ticks[0], ticks.at(-1)!]

  const x = (i: number) => PAD.left + (data.length <= 1 ? plotWidth / 2 : (plotWidth * i) / (data.length - 1))
  const y = (value: number) => PAD.top + plotHeight - ((value - bottom) / (top - bottom)) * plotHeight
  const points = data.map((d, i) => ({ x: x(i), y: y(d.value) }))
  const line = smoothPath(points)
  const area = points.length ? `${line} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : ''
  const labelIndexes = pickLabelIndexes(data.length, Math.max(2, Math.floor(plotWidth / 64)))

  const handleMove = (event: MouseEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - rect.left) / rect.width
    setHoverIndex(Math.round(ratio * (data.length - 1)))
  }

  const hovered = hoverIndex === null ? null : { point: points[hoverIndex], datum: data[hoverIndex] }

  return (
    <div ref={containerRef} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.14} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#eef0f4" strokeDasharray="3 3" />
              <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize={11} fill="#8f99a7">
                {formatAxis(tick)}
              </text>
            </g>
          ))}

          {data.map((d, i) =>
            labelIndexes.has(i) ? (
              <text
                key={`${d.label}-${i}`}
                x={x(i)}
                y={height - 6}
                textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
                fontSize={11}
                fill="#8f99a7"
              >
                {d.label}
              </text>
            ) : null,
          )}

          <path d={area} fill={`url(#${gradientId})`} />
          <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />

          {hovered && (
            <g pointerEvents="none">
              <line x1={hovered.point.x} x2={hovered.point.x} y1={PAD.top} y2={y(bottom)} stroke="#c7cbe9" />
              <circle cx={hovered.point.x} cy={hovered.point.y} r={5} fill={color} stroke="#fff" strokeWidth={2} />
            </g>
          )}

          <rect
            x={PAD.left}
            y={PAD.top}
            width={plotWidth}
            height={plotHeight}
            fill="transparent"
            onMouseMove={handleMove}
            onMouseLeave={() => setHoverIndex(null)}
          />
        </svg>
      )}

      {hovered && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-[#20242d] px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
          style={{ left: Math.min(Math.max(hovered.point.x, 60), width - 60), top: hovered.point.y - 10 }}
        >
          <p className="text-[#b0b7c3]">{hovered.datum.label}</p>
          <p className="font-semibold">{formatValue(hovered.datum.value)}</p>
        </div>
      )}
    </div>
  )
}
