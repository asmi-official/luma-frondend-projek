import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { costSuggestionsOptions } from '../../api/autoCost'
import { formatNumber } from '../../utils/currency'
import AutoCostDrawer from './AutoCostDrawer'

type AutoCostNoticeProps = { branchId: string; isBulk: boolean }

/** Products from before costs could be worked out, once their materials and prices are complete. Nothing changes until they are picked */
export default function AutoCostNotice({ branchId, isBulk }: AutoCostNoticeProps) {
  const { data: suggestions = [] } = useQuery(costSuggestionsOptions(branchId))
  const [isOpen, setIsOpen] = useState(false)
  if (suggestions.length === 0) return null

  return (
    <>
      <div className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">
        <p className="min-w-0">
          <b className="font-semibold">{formatNumber(suggestions.length)} produk bisa dihitung otomatis.</b> Bahan dan harganya sudah lengkap.
        </p>
        <button type="button" onClick={() => setIsOpen(true)} className="-my-1.5 h-9 shrink-0 px-2 font-semibold text-[#4e5bd6] hover:text-[#3f4bc0]">
          Lihat
        </button>
      </div>
      {isOpen && <AutoCostDrawer branchId={branchId} suggestions={suggestions} isBulk={isBulk} onClose={() => setIsOpen(false)} />}
    </>
  )
}
