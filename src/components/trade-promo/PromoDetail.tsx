import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { stopTradePromo, type TradePromoDetail } from '../../api/tradePromo'
import { debitNotePath } from '../../lib/notificationLink'
import { CreateDebitNote } from '../debit-note/CreateDebitNote'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import ReasonForm from '../global/ReasonForm'
import WarningNote from '../global/WarningNote'
import { PromoActions, type PromoStep } from './PromoActions'
import { PromoAgreement } from './PromoAgreement'
import { PromoBudget } from './PromoBudget'
import { PromoForm } from './PromoForm'
import { PromoPills } from './PromoPills'
import { describePromo } from './promoText'
import { PromoUsages } from './PromoUsages'
import { usePromoAction } from './usePromoAction'

/** One promo: what was agreed, who used it, and what can be claimed */
export function PromoDetail({ promo, onBack }: { promo: TradePromoDetail; onBack: () => void }) {
  const [step, setStep] = useState<PromoStep | null>(null)
  const navigate = useNavigate()
  const stop = usePromoAction(stopTradePromo)
  const close = () => setStep(null)
  const isOver = promo.status === 'stopped' || promo.status === 'cancelled' || promo.period === 'ended'
  const isOfficial = promo.approved_at !== null

  return (
    <>
      <button type="button" onClick={onBack} className="-mb-2 flex h-9 items-center gap-1.5 self-start text-[13px] font-semibold text-[#4e5bd6]">
        <ArrowLeft size={16} />
        Semua Kesepakatan
      </button>
      <header className="flex w-full flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-xl leading-[1.2] font-semibold break-words text-[#20242d] sm:text-2xl">{promo.name}</h1>
          <p className="text-xs leading-[1.4] break-words text-[#6a7789] sm:text-sm">{promo.promo_no}, {promo.company?.company_name ?? '-'}</p>
          <div className="flex flex-wrap gap-1.5"><PromoPills promo={promo} /></div>
        </div>
        <PromoActions promo={promo} onStep={setStep} />
      </header>

      {promo.change_request && <WarningNote title={`${promo.change_request.by}, ${promo.supplier_name}:`}>“{promo.change_request.text}”</WarningNote>}
      {isOfficial && <PromoBudget promo={promo} />}
      {isOfficial && <PromoUsages promo={promo} usages={promo.usages} />}

      <div className="grid w-full items-start gap-4 lg:grid-cols-2">
        <section className="rounded-xl bg-white"><FactList facts={describePromo(promo)} /></section>
        <div className="flex flex-col gap-4">
          <PromoAgreement promo={promo} />
          {isOfficial && !isOver && <InfoNote title="Isinya terkunci">Kalau ada yang berubah, hentikan promo ini lalu terbitkan yang baru.</InfoNote>}
        </div>
      </div>
      {!isOver && (
        <button type="button" onClick={() => setStep('stop')} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
          {isOfficial ? 'Hentikan Promo' : 'Batalkan Promo'}
        </button>
      )}

      {step === 'edit' && <PromoForm branchId={promo.company_id} promo={promo} onClose={close} onSaved={close} />}
      {step === 'claim' && <CreateDebitNote promo={promo} onClose={close} onCreated={({ id }) => navigate(debitNotePath(id))} />}
      {step === 'stop' && (
        <ReasonForm
          title={isOfficial ? 'Hentikan Promo Ini?' : 'Batalkan Promo Ini?'}
          subtitle={promo.name}
          submitLabel={isOfficial ? 'Ya, Hentikan' : 'Ya, Batalkan'}
          placeholder="Contoh: stok barangnya habis"
          hint={isOfficial ? 'Tidak bisa dipakai lagi di SO baru. SO yang sudah memakainya tetap mendapat promonya dan tetap bisa diklaim.' : 'Tersimpan bersama promo ini.'}
          onSend={(reason) => stop.mutateAsync({ id: promo.id, reason })}
          onClose={close}
        />
      )}
    </>
  )
}
