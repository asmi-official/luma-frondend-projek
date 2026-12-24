import { useState } from 'react'
import { useElementWidth } from '../../../hooks/useElementWidth'
import type { ChartPoint } from './AreaTrendChart'
import { niceMax, pickLabelIndexes } from './chartScale'

type ColumnChartProps = {
  data: ChartPoint[]
  /** Fill of each bar, e.g. darker for the busiest */
  colorOf: (point: ChartPoint, maxValue: number) => string
  /** Tooltip value, e.g. 42 -> "42 transaksi" */
  formatValue: (value: number) => string
  /** Tooltip heading, e.g. "12" -> "12.00" */
  formatLabel?: (label: string) => string
  ariaLabel: string
  height?: number
}

const PAD = { top: 8, right: 4, bottom: 22, left: 30 }

/** Vertical bars on a zero baseline with rounded tops and a tooltip per bar */
export default function ColumnChart({
  data,
  colorOf,
  formatValue,
  formatLabel = (label) => label,
  ariaLabel,
  height = 148,
}: ColumnChartProps) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>()
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  const maxValue = Math.max(...data.map((d) => d.value), 0)
  // Bars count things, so every gridline lands on a whole number
  const top = Math.ceil(niceMax(maxValue) / 4) * 4
  const ticks = [0, 1, 2, 3, 4].map((i) => (top / 4) * i)
  const plotWidth = Math.max(0, width - PAD.left - PAD.right)
  const plotHeight = height - PAD.top - PAD.bottom
  const slot = data.length ? plotWidth / data.length : 0
  const labelIndexes = pickLabelIndexes(data.length, Math.max(2, Math.floor(plotWidth / 18)))
  const barWidth = Math.min(16, slot * 0.6)
  const y = (value: number) => PAD.top + plotHeight - (value / top) * plotHeight

  /** Bar with only its top corners rounded, sitting on the baseline */
  const barPath = (x: number, value: number) => {
    const barTop = y(value)
    const base = y(0)
    const r = Math.min(4, barWidth / 2, base - barTop)
    return `M${x},${base} V${barTop + r} Q${x},${barTop} ${x + r},${barTop} H${x + barWidth - r} Q${x + barWidth},${barTop} ${x + barWidth},${barTop + r} V${base} Z`
  }

  const hovered = hoverIndex === null ? null : data[hoverIndex]
  const hoveredCenter = hoverIndex === null ? 0 : PAD.left + slot * hoverIndex + slot / 2

  return (
    <div ref={containerRef} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel}>
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#eef0f4" strokeDasharray="3 3" />
              <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize={10} fill="#8f99a7">
                {tick}
              </text>
            </g>
          ))}

          {data.map((d, i) => {
            const center = PAD.left + slot * i + slot / 2
            return (
              <g key={`${d.label}-${i}`}>
                {d.value > 0 && <path d={barPath(center - barWidth / 2, d.value)} fill={colorOf(d, maxValue)} />}
                {labelIndexes.has(i) && (
                  <text x={center} y={height - 6} textAnchor="middle" fontSize={10} fill="#8f99a7">
                    {d.label}
                  </text>
                )}
                {/* Hit area wider and taller than the bar itself */}
                <rect
                  x={PAD.left + slot * i}
                  y={PAD.top}
                  width={slot}
                  height={plotHeight}
                  fill="transparent"
                  onMouseEnter={() => setHoverIndex(i)}
                  onMouseLeave={() => setHoverIndex(null)}
                />
              </g>
            )
          })}
        </svg>
      )}

      {hovered && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-[#20242d] px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
          style={{ left: Math.min(Math.max(hoveredCenter, 50), width - 50), top: y(hovered.value) - 8 }}
        >
          <p className="text-[#b0b7c3]">{formatLabel(hovered.label)}</p>
          <p className="font-semibold">{formatValue(hovered.value)}</p>
        </div>
      )}
    </div>
  )
}
