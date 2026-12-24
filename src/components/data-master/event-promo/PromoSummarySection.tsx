import type { ReactNode } from 'react'
import { useWatch, type Control } from 'react-hook-form'
import { formatPromoBenefit, formatPromoPeriod } from '../../../pages/data-master/event-promo/format'
import type { PromoFormValues } from '../../../pages/data-master/event-promo/types'

function SummaryItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-1 leading-[1.4]">
      <p className="text-xs text-[#6a7789]">{label}</p>
      {children}
    </div>
  )
}

/** Shown once the promo is complete enough to summarize */
export default function PromoSummarySection({ control }: { control: Control<PromoFormValues> }) {
  const [name, products, discountType, discountValue, startDate, endDate, useTime, startTime, endTime, specialPrices] = useWatch({
    control,
    name: [
      'name',
      'products',
      'discountType',
      'discountValue',
      'startDate',
      'endDate',
      'useTime',
      'startTime',
      'endTime',
      'specialPrices',
    ],
  })

  const hasBenefit =
    discountType === 'special_price'
      ? products.every((product) => (specialPrices[product.id] ?? 0) > 0)
      : discountValue > 0
  const isComplete = name.trim() && products.length > 0 && hasBenefit && startDate && endDate
  if (!isComplete) return null

  const benefit = formatPromoBenefit(discountType, discountValue)
  const timeRange = useTime && startTime && endTime ? `, ${startTime} – ${endTime}` : ''

  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl border border-[#dde0f6] bg-[#f2f3fd] p-4 sm:p-6">
      <p className="text-lg leading-[1.4] font-semibold text-[#20242d]">Ringkasan Promo</p>

      <div className="flex w-full flex-col items-start gap-5 sm:flex-row sm:gap-4">
        <div className="flex w-full flex-col gap-5 sm:w-[185px] sm:shrink-0">
          <SummaryItem label="Nama Promo">
            <p className="text-sm font-semibold text-[#20242d]">{name.trim()}</p>
          </SummaryItem>
          <SummaryItem label="Aturan">
            <p className="text-sm font-semibold text-[#149042]">{benefit}</p>
          </SummaryItem>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <SummaryItem label="Produk">
            <p className="text-sm font-semibold text-[#20242d]">{products.length} Produk</p>
            <p className="text-xs text-[#4d5057]">{products.map((product) => product.name).join(', ')}</p>
          </SummaryItem>
          <SummaryItem label="Periode">
            <p className="text-[15px] leading-[normal] font-semibold text-[#20242d]">
              {formatPromoPeriod(startDate, endDate)}
              {timeRange}
            </p>
          </SummaryItem>
        </div>
      </div>
    </div>
  )
}
