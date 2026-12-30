import { Check, FileText, Pencil, ReceiptText } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { allowTradePromo, downloadPromoReport, type TradePromoDetail } from '../../api/tradePromo'
import { useAccess } from '../../hooks/useAccess'
import { getApiErrorMessage } from '../../lib/apiError'
import { canOpenMenu } from '../../lib/menuAccess'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { claimableUsages } from './promoText'
import { usePromoAction } from './usePromoAction'

export type PromoStep = 'edit' | 'claim' | 'stop'

/** What can be done with the promo now, the main step last */
export function PromoActions({ promo, onStep }: { promo: TradePromoDetail; onStep: (step: PromoStep) => void }) {
  const { isOwner, menus } = useAccess()
  const allow = usePromoAction(allowTradePromo)
  const report = useMutation({ mutationFn: () => downloadPromoReport(promo) })
  const { status, funded_by, approved_at } = promo
  const isOpen = status === 'draft' || status === 'waiting_owner' || status === 'proposed' || status === 'revising'
  const isClaimable = funded_by === 'supplier' && approved_at !== null && canOpenMenu(menus, 'Debit & Credit Note')
  const error = allow.error ?? report.error

  return (
    <div className="flex w-full flex-col gap-2 lg:w-auto lg:items-end">
      <div className="flex w-full gap-3 empty:hidden lg:w-auto lg:[&>*]:flex-none lg:[&>*]:px-4">
        {approved_at && (
          <PanelButton isOutlined icon={<FileText size={18} />} disabled={report.isPending} onClick={() => report.mutate()}>
            {report.isPending ? 'Mengunduh...' : 'Laporan'}
          </PanelButton>
        )}
        {isOpen && (
          <PanelButton isOutlined={status === 'waiting_owner' && isOwner} icon={<Pencil size={18} />} onClick={() => onStep('edit')}>
            {status === 'draft' ? 'Ubah atau Terbitkan' : status === 'revising' ? 'Ubah & Kirim Lagi' : 'Ubah'}
          </PanelButton>
        )}
        {status === 'waiting_owner' && isOwner && (
          <PanelButton icon={<Check size={18} />} disabled={allow.isPending} onClick={() => allow.mutate(promo.id)}>
            {allow.isPending ? 'Menyimpan...' : 'Izinkan'}
          </PanelButton>
        )}
        {isClaimable && (
          <PanelButton icon={<ReceiptText size={18} />} disabled={claimableUsages(promo).length === 0} onClick={() => onStep('claim')}>
            Buat Klaim
          </PanelButton>
        )}
      </div>
      <FormErrorMessage message={error ? getApiErrorMessage(error, 'Gagal. Silakan coba lagi.') : null} />
    </div>
  )
}
