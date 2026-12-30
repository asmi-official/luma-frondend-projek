import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useApplyAutoCosts, type CostSuggestion } from '../../api/autoCost'
import CheckIcon from '../../icon/CheckIcon'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatMoney, formatNumber } from '../../utils/currency'
import DrawerPanel from '../global/DrawerPanel'
import { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import { describeProfit, getProfit, isBigDifference, productPrice } from './productCost'

type AutoCostDrawerProps = { branchId: string; suggestions: CostSuggestion[]; isBulk: boolean; onClose: () => void }

/** Pick the products whose cost follows their materials from now on. A big difference starts unpicked */
export default function AutoCostDrawer({ branchId, suggestions, isBulk, onClose }: AutoCostDrawerProps) {
  const [picked, setPicked] = useState(() => suggestions.filter(({ cost_price, new_cost }) => !isBigDifference(cost_price, new_cost)).map(({ id }) => id))
  const apply = useApplyAutoCosts(onClose)
  const isAllPicked = picked.length === suggestions.length
  const toggle = (id: string) => setPicked((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))

  return (
    <DrawerPanel
      open
      onClose={onClose}
      title="Hitung Modal Otomatis"
      description="Pilih produk yang modalnya mau dihitung dari bahan."
      footer={
        <>
          <PanelButton isOutlined onClick={onClose}>
            Batal
          </PanelButton>
          <PanelButton disabled={picked.length === 0 || apply.isPending} onClick={() => apply.mutate({ company_id: branchId, product_ids: picked })}>
            {apply.isPending ? 'Menyimpan...' : `Pakai untuk ${formatNumber(picked.length)} Produk`}
          </PanelButton>
        </>
      }
    >
      <div className="flex flex-col gap-3 p-4 sm:p-6">
        <FormErrorMessage message={apply.isError ? getApiErrorMessage(apply.error) : null} />
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <p className="text-[#6a7789]">
            {formatNumber(picked.length)} dari {formatNumber(suggestions.length)} dipilih
          </p>
          <button type="button" onClick={() => setPicked(isAllPicked ? [] : suggestions.map(({ id }) => id))} className="h-9 font-semibold text-[#4e5bd6]">
            {isAllPicked ? 'Kosongkan' : 'Pilih Semua'}
          </button>
        </div>
        {suggestions.map((suggestion) => (
          <SuggestionCard key={suggestion.id} suggestion={suggestion} isBulk={isBulk} isPicked={picked.includes(suggestion.id)} onToggle={() => toggle(suggestion.id)} />
        ))}
        <InfoNote>Penjualan yang sudah tercatat tidak berubah. Modal baru dipakai mulai penjualan berikutnya.</InfoNote>
      </div>
    </DrawerPanel>
  )
}

type SuggestionCardProps = { suggestion: CostSuggestion; isBulk: boolean; isPicked: boolean; onToggle: () => void }

function SuggestionCard({ suggestion, isBulk, isPicked, onToggle }: SuggestionCardProps) {
  const { name, cost_price, new_cost } = suggestion
  const profit = getProfit(new_cost, productPrice(suggestion, isBulk))
  const isDoubtful = isBigDifference(cost_price, new_cost)
  return (
    <button type="button" role="checkbox" aria-checked={isPicked} onClick={onToggle} className="flex w-full items-start gap-3 rounded-xl border border-[#ebedf1] bg-white p-3 text-left text-[13px] leading-[1.5] hover:bg-[#fafafb]">
      <span className={`mt-px flex size-[18px] shrink-0 items-center justify-center rounded ${isPicked ? 'bg-[#4e5bd6] text-white' : 'border border-[#cbced2] bg-white'}`}>
        {isPicked && <CheckIcon size={12} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center justify-between gap-x-3">
          <span className="min-w-0 font-semibold break-words text-[#20242d]">{name}</span>
          <span className="flex shrink-0 items-center gap-1.5 text-[#6a7789]">
            {formatMoney(cost_price)}
            <ArrowRight size={14} aria-label="menjadi" />
            <b className="font-semibold text-[#20242d]">{formatMoney(new_cost)}</b>
          </span>
        </span>
        <span className={isDoubtful ? 'text-[#b97855]' : 'text-[#6a7789]'}>
          {isDoubtful ? 'Selisihnya besar, periksa takarannya dulu' : profit && describeProfit(profit).replace(/^(Untung|Rugi)/, '$1 jadi')}
        </span>
      </span>
    </button>
  )
}
