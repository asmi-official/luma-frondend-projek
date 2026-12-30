import { useQuery } from '@tanstack/react-query'
import { agreementsOptions, supplierAgreementOptions } from '../../api/supplierAgreement'
import { formatShortMonthDate } from '../../utils/date'
import { AddButton } from '../claim/AddButton'
import { OptionCard } from '../claim/OptionCard'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import StatusPill from '../global/StatusPill'
import { CostClaimForm } from './CostClaimForm'

/** Nobody has more agreements than this with their suppliers */
const LIMIT = 100

type PickCostProps = { branchId: string; onClose: () => void; /** Null = a cost nobody agreed to before */ onPick: (agreementId: string | null) => void; onAdd: () => void }

/** Which agreed cost was paid first. One that ended still covers the expenses from its own dates */
export function PickCost({ branchId, onClose, onPick, onAdd }: PickCostProps) {
  const { data, isPending, isError } = useQuery(agreementsOptions({ type: 'cost', company_id: branchId, page: 1, limit: LIMIT }))
  const agreements = (data?.data ?? []).filter(({ status }) => status === 'active' || status === 'stopped')
  return (
    <DrawerPanel open onClose={onClose} title="Biaya Pengganti">
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        {(isPending || isError) && <p className={`py-4 text-center text-sm ${isError ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>{isError ? 'Kesepakatan gagal dimuat. Silakan coba lagi.' : 'Memuat kesepakatan...'}</p>}
        {agreements.map((agreement) => (
          <OptionCard
            key={agreement.id}
            title={agreement.name}
            description={`${agreement.supplier_name}, sampai ${formatShortMonthDate(agreement.ends_on)}`}
            pill={<StatusPill tone={agreement.status === 'active' ? 'green' : 'gray'}>{agreement.status === 'active' ? 'Resmi' : 'Dihentikan'}</StatusPill>}
            onClick={() => onPick(agreement.id)}
          />
        ))}
        <OptionCard title="Biaya lain" description="Belum ada kesepakatannya" onClick={() => onPick(null)} />
        <AddButton label="Catat Biaya Baru" onClick={onAdd} />
        <InfoNote title="Belum ada kesepakatan?">Biayanya tetap bisa ditagih, tapi foto atau PDF buktinya wajib.</InfoNote>
      </div>
    </DrawerPanel>
  )
}

/** The agreement itself says how much the supplier takes on */
export function ClaimCost({ branchId, agreementId, onClose, onCreated }: { branchId: string; agreementId: string | null; onClose: () => void; onCreated: (note: { id: string }) => void }) {
  const { data: agreement, isError } = useQuery({ ...supplierAgreementOptions(agreementId ?? ''), enabled: agreementId !== null })
  if (agreementId === null || agreement) return <CostClaimForm branchId={branchId} agreement={agreement ?? null} note={null} onClose={onClose} onSent={onCreated} />
  return (
    <DrawerPanel open onClose={onClose} title="Biaya Pengganti">
      <p className="py-14 text-center text-sm text-[#6a7789]">{isError ? 'Kesepakatan gagal dimuat. Silakan coba lagi.' : 'Memuat...'}</p>
    </DrawerPanel>
  )
}
