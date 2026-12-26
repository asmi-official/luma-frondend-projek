import { ArrowDown, ArrowUp, Minus, RefreshCw, WandSparkles } from 'lucide-react'
import type { DashboardData, InsightTopic } from '../../../api/dashboard'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import type { PeriodSelection } from '../../../utils/period'
import { formatLastUpdated } from '../../../utils/relativeTime'
import DialogPanel from '../../global/DialogPanel'
import { capitalize, compareLabel, formatPercent, periodPhrase } from '../dashboardText'
import { InsightContent, type InsightQuery } from '../InsightContent'
import { toKpis } from '../kpis'
import { TrendIndicator } from '../TrendIndicator'
import { AiNote, Pill } from './dialogParts'

const TOPIC_ICONS: Record<InsightTopic, string> = {
  penjualan: 'trending-up',
  jam: 'clock-3',
  produk: 'package-2',
  bundling: 'package-plus',
  promo: 'badge-percent',
  stok: 'boxes',
}

const TREND_STYLES = {
  up: { icon: ArrowUp, box: 'bg-[#edfaf3] text-[#19875a]', text: 'text-[#19875a]' },
  down: { icon: ArrowDown, box: 'bg-[#fff0f1] text-[#a72131]', text: 'text-[#a72131]' },
  flat: { icon: Minus, box: 'bg-[#f2f3f7] text-[#8f99a7]', text: 'text-[#8f99a7]' },
}

const trendStyle = (percent: number | null) => (!percent ? TREND_STYLES.flat : percent > 0 ? TREND_STYLES.up : TREND_STYLES.down)

const formatChange = (percent: number) => `${percent > 0 ? '+' : percent < 0 ? '−' : ''}${formatPercent(Math.abs(percent))}`

type AnalysisModalProps = {
  open: boolean
  onClose: () => void
  dashboard: DashboardData
  period: PeriodSelection
  query: InsightQuery
}

/** "Analisis Lengkap Luma": the period's figures and trends, with the AI's insight and recommendations */
export function AnalysisModal({ open, onClose, dashboard, period, query }: AnalysisModalProps) {
  const kpis = toKpis(dashboard.totals)
  const insight = query.insight?.status === 'done' ? query.insight : null

  return (
    <DialogPanel
      open={open}
      onClose={onClose}
      width={680}
      leading={
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#edeffb] text-[#4e5bd6]">
          <WandSparkles size={16} />
        </span>
      }
      title={
        <>
          Analisis Lengkap Luma
          <Pill tone="blue">AI</Pill>
        </>
      }
      subtitle={capitalize(periodPhrase(period))}
    >
      <div className="grid grid-cols-2 gap-2.5 border-b border-[#f0f1f5] bg-[#fafbff] px-4 py-4 sm:px-7 sm:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="flex min-w-0 flex-col rounded-xl border border-[#f0f1f5] bg-white p-3">
            <p className="truncate text-[11px] leading-[16.5px] font-medium text-[#8f99a7]">{kpi.label}</p>
            <p className="truncate pt-0.5 text-[15px] leading-[22.5px] font-bold text-[#20242d]">{kpi.value}</p>
            <TrendIndicator changePercent={kpi.changePercent} />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-6 px-4 py-6 sm:px-7">
        <div className="flex flex-col gap-2.5 rounded-2xl bg-[#f7f8fd] p-5">
          <InsightContent query={query} />
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm leading-[21px] font-semibold text-[#20242d]">Ringkasan Tren</h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {kpis.map((kpi) => {
              const { icon: Icon, box, text } = trendStyle(kpi.changePercent)
              return (
                <div key={kpi.label} className="flex items-center gap-3 rounded-xl border border-[#f0f1f5] p-3.5">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${box}`}>
                    <Icon size={18} />
                  </span>
                  <div className="flex flex-col">
                    <p className="text-[11px] leading-[16.5px] font-medium text-[#8f99a7]">{kpi.trendLabel}</p>
                    <p className={`text-[15px] leading-[22.5px] font-bold ${text}`}>
                      {kpi.changePercent === null ? 'Belum ada pembanding' : formatChange(kpi.changePercent)}
                    </p>
                    {kpi.changePercent !== null && <p className="text-[11px] leading-[16.5px] text-[#8f99a7]">{compareLabel(period)}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {insight && (
          <>
            <section className="flex flex-col gap-3">
              <h3 className="text-sm leading-[21px] font-semibold text-[#20242d]">Rekomendasi Luma</h3>
              <div className="flex flex-col gap-2.5">
                {insight.recommendations.map((item) => (
                  <div key={item.title} className="flex items-start gap-3.5 rounded-[14px] border border-[#f0f1f5] p-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f7f8fd] text-[#4e5bd6]">
                      <DynamicLucideIcon name={TOPIC_ICONS[item.topic]} size={18} />
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <p className="text-[13.5px] leading-[20.25px] font-semibold text-[#20242d]">{item.title}</p>
                      <p className="text-[13px] leading-5 text-[#6a7789]">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <AiNote>
              <p className="text-[12.5px] leading-[19px]">
                Insight ini dihasilkan secara otomatis oleh <span className="font-semibold">Luma AI</span> berdasarkan data operasional
                bisnis Anda. Selalu verifikasi dengan kondisi lapangan sebelum mengambil keputusan.
              </p>
              <p className="flex items-center gap-1 pt-2 text-[11px] leading-[16.5px] text-[#b08a00]">
                <RefreshCw size={12} />
                Ditulis {formatLastUpdated(insight.generated_at)}, diperbarui otomatis setiap hari
              </p>
            </AiNote>
          </>
        )}
      </div>
    </DialogPanel>
  )
}
