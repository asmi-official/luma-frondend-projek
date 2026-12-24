import { ArrowDown, ArrowUp, RefreshCw, WandSparkles } from 'lucide-react'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { DUMMY_ANALYSIS } from '../../../pages/dashboard/dummyDetails'
import type { Insight } from '../../../pages/dashboard/types'
import DialogPanel from '../../global/DialogPanel'
import { TrendIndicator } from '../TrendIndicator'
import { AiNote, Pill } from './dialogParts'

const formatChange = (percent: number) =>
  `${percent >= 0 ? '+' : '−'}${Math.abs(percent).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`

/** "Analisis Lengkap Luma": today's figures, the headline insight, trend summary and recommendations */
export function AnalysisModal({ open, onClose, insight }: { open: boolean; onClose: () => void; insight: Insight }) {
  const analysis = DUMMY_ANALYSIS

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
      subtitle={analysis.dateLabel}
    >
      <div className="grid grid-cols-2 gap-2.5 border-b border-[#f0f1f5] bg-[#fafbff] px-7 py-4 sm:grid-cols-4">
        {analysis.kpis.map((kpi) => (
          <div key={kpi.label} className="flex min-w-0 flex-col rounded-xl border border-[#f0f1f5] bg-white p-3">
            <p className="truncate text-[11px] leading-[16.5px] font-medium text-[#8f99a7]">{kpi.label}</p>
            <p className="truncate pt-0.5 text-[15px] leading-[22.5px] font-bold text-[#20242d]">{kpi.value}</p>
            <TrendIndicator changePercent={kpi.changePercent} />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-6 px-7 py-6">
        <div className="flex flex-col gap-2.5 rounded-2xl bg-[#f7f8fd] p-5">
          <p className="text-[15px] leading-[22.5px] font-semibold text-[#20242d]">{insight.headline}</p>
          <p className="text-[13.5px] leading-[22px] text-[#6a7789]">
            {insight.body.map((segment, i) => (
              <span key={i} className={segment.highlight ? 'font-semibold text-[#4e5bd6]' : undefined}>
                {segment.text}
              </span>
            ))}
          </p>
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm leading-[21px] font-semibold text-[#20242d]">Ringkasan Tren</h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {analysis.trends.map((trend) => {
              const isUp = trend.changePercent >= 0
              return (
                <div key={trend.label} className="flex items-center gap-3 rounded-xl border border-[#f0f1f5] p-3.5">
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${isUp ? 'bg-[#edfaf3] text-[#19875a]' : 'bg-[#fff0f1] text-[#a72131]'}`}
                  >
                    {isUp ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
                  </span>
                  <div className="flex flex-col">
                    <p className="text-[11px] leading-[16.5px] font-medium text-[#8f99a7]">{trend.label}</p>
                    <p className={`text-[15px] leading-[22.5px] font-bold ${isUp ? 'text-[#19875a]' : 'text-[#a72131]'}`}>
                      {formatChange(trend.changePercent)}
                    </p>
                    <p className="text-[11px] leading-[16.5px] text-[#8f99a7]">vs kemarin</p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm leading-[21px] font-semibold text-[#20242d]">Rekomendasi Luma</h3>
          <div className="flex flex-col gap-2.5">
            {analysis.recommendations.map((item) => (
              <div key={item.title} className="flex items-start gap-3.5 rounded-[14px] border border-[#f0f1f5] p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f7f8fd] text-[#4e5bd6]">
                  <DynamicLucideIcon name={item.icon} size={18} />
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
            Diperbarui otomatis setiap hari
          </p>
        </AiNote>
      </div>
    </DialogPanel>
  )
}
