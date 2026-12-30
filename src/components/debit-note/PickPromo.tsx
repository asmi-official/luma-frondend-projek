import { useQueries, useQuery } from '@tanstack/react-query'
import { agreementsOptions } from '../../api/supplierAgreement'
import { tradePromoDetailOptions } from '../../api/tradePromo'
import { AddButton } from '../claim/AddButton'
import { ClaimTypePill } from '../claim/ClaimTypePill'
import { OptionCard } from '../claim/OptionCard'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import StatusPill from '../global/StatusPill'
import { formatClaimable } from '../supplier-agreement/agreementText'
import { CreateDebitNote } from './CreateDebitNote'

/** Nobody has more promos than this that still wait for a claim */
const LIMIT = 100
const TYPES = ['promo', 'bonus'] as const

type PickPromoProps = { branchId: string; onClose: () => void; onPick: (promoId: string) => void; onAdd: () => void }

/** The promos with something to claim. One that ended can still be claimed, so those are listed too */
export function PickPromo({ branchId, onClose, onPick, onAdd }: PickPromoProps) {
  const lists = useQueries({ queries: TYPES.map((type) => agreementsOptions({ type, company_id: branchId, page: 1, limit: LIMIT })) })
  const promos = lists.flatMap(({ data }) => data?.data ?? []).filter(({ claimable }) => (claimable?.amount ?? 0) > 0)
  const isPending = lists.some((list) => list.isPending)

  return (
    <DrawerPanel open onClose={onClose} title="Promo atau Bonus">
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        {promos.map((promo) => (
          <OptionCard
            key={promo.id}
            title={promo.name}
            description={`${promo.supplier_name}, ${promo.no}`}
            pill={<span className="flex flex-wrap gap-1.5"><ClaimTypePill type={promo.type} /><StatusPill tone="amber">Bisa diklaim {formatClaimable(promo)}</StatusPill></span>}
            onClick={() => onPick(promo.id)}
          />
        ))}
        {promos.length === 0 && (
          <p className={`py-8 text-center text-sm leading-[1.5] ${lists.some(({ isError }) => isError) ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>
            {isPending ? 'Memuat promo...' : lists.some(({ isError }) => isError) ? 'Promo gagal dimuat. Silakan coba lagi.' : 'Belum ada yang bisa diklaim. SO bisa diklaim setelah semua barangnya diterima customer, dan sebelum batas klaimnya lewat.'}
          </p>
        )}
        <AddButton label="Buat Promo Baru" onClick={onAdd} />
        <InfoNote title="Promo baru harus disetujui supplier">Sesudah disetujui dan dipakai di Sales Order, baru bisa ditagih.</InfoNote>
      </div>
    </DrawerPanel>
  )
}

/** Which orders can be claimed is only known with the promo itself */
export function ClaimPromo({ promoId, onClose, onCreated }: { promoId: string; onClose: () => void; onCreated: (note: { id: string }) => void }) {
  const { data: promo, isError } = useQuery(tradePromoDetailOptions(promoId))
  if (promo) return <CreateDebitNote promo={promo} onClose={onClose} onCreated={onCreated} />
  return (
    <DrawerPanel open onClose={onClose} title="Buat Debit Note">
      <p className="py-14 text-center text-sm text-[#6a7789]">{isError ? 'Promo gagal dimuat. Silakan coba lagi.' : 'Memuat promo...'}</p>
    </DrawerPanel>
  )
}
