import { useQuery } from '@tanstack/react-query'
import { Factory } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { creditNotesOptions, type CreditNoteStage } from '../../api/creditNote'
import { debitNotesOptions, type DebitNoteStage } from '../../api/debitNote'
import { agreementsOptions, type Agreement, type AgreementStage } from '../../api/supplierAgreement'
import { tradePromoDetailOptions } from '../../api/tradePromo'
import { ClaimPanel } from '../../components/claim/ClaimPanel'
import { ClaimTabs, type ClaimTab } from '../../components/claim/ClaimTabs'
import { CreditNoteDrawer } from '../../components/credit-note/CreditNoteDrawer'
import { CreditNoteList } from '../../components/credit-note/CreditNoteList'
import { CREDIT_TYPES } from '../../components/credit-note/creditNoteText'
import { CreateFlow, type CreateStep } from '../../components/debit-note/CreateFlow'
import { DebitNoteDrawer } from '../../components/debit-note/DebitNoteDrawer'
import { DebitNoteList } from '../../components/debit-note/DebitNoteList'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import PageHeader from '../../components/global/PageHeader'
import { AgreementDrawer } from '../../components/supplier-agreement/AgreementDrawer'
import { AgreementList } from '../../components/supplier-agreement/AgreementList'
import { PromoDetail } from '../../components/trade-promo/PromoDetail'
import { useSupplyChain } from '../../hooks/useSupplyChain'
import { AGREEMENT_PARAM, AGREEMENT_TYPE, CREDIT_PARAM, CREDIT_TYPE, DETAIL_PARAM, PROMO_PARAM, TAB_PARAM } from '../../lib/notificationLink'

const NOTE_STAGES: { value: DebitNoteStage; label: string }[] = [
  { value: 'waiting', label: 'Menunggu Supplier' },
  { value: 'checking', label: 'Perlu Dicek' },
  { value: 'open', label: 'Belum Lunas' },
  { value: 'paid', label: 'Lunas' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

const CREDIT_STAGES: { value: CreditNoteStage; label: string }[] = [
  { value: 'waiting', label: 'Menunggu' },
  { value: 'balance', label: 'Jadi Saldo' },
  { value: 'transfer', label: 'Menunggu Transfer' },
  { value: 'done', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

const AGREEMENT_STAGES: { value: AgreementStage; label: string }[] = [
  { value: 'waiting', label: 'Belum Resmi' },
  { value: 'running', label: 'Berlaku' },
  { value: 'history', label: 'Selesai' },
]

const NO_NOTES = { title: 'Belum ada debit note', description: 'Tekan Buat untuk menagih promo, bonus, salah harga, atau biaya ke supplier.' }
const NO_CREDITS = { title: 'Belum ada credit note', description: 'Tekan Buat untuk memberi customer potongan: harga kemahalan, potongan menyusul, atau biaya yang ditalanginya.' }
const NO_AGREEMENTS = { title: 'Belum ada kesepakatan', description: 'Tekan Buat untuk mencatat promo, harga, atau biaya yang disepakati dengan supplier.' }

const TITLE = 'Debit & Credit Note'
const AGREEMENTS = { [TAB_PARAM]: AGREEMENT_TYPE }
const CREDITS = { [TAB_PARAM]: CREDIT_TYPE }

const TAB_PARAMS: Record<ClaimTab, Record<string, string>> = { notes: {}, credits: CREDITS, agreements: AGREEMENTS }

/** What an agreement is billed from: its orders for a promo, a purchase order for a price, an expense for a cost */
const claimStep = ({ type, id }: Pick<Agreement, 'type' | 'id'>): CreateStep => (type === 'price' ? { name: 'pick-order' } : { name: type === 'cost' ? 'claim-cost' : 'claim-promo', id })

/** Agreements with suppliers and what is billed because of them. What is open is in the address, so a notification can lead to it */
export default function DebitNotes() {
  const [params, setParams] = useSearchParams()
  const [flow, setFlow] = useState<{ start: CreateStep; branchId: string | null } | null>(null)
  const promoId = params.get(PROMO_PARAM)
  const noteId = params.get(DETAIL_PARAM)
  const agreementId = params.get(AGREEMENT_PARAM)
  const creditId = params.get(CREDIT_PARAM)
  // Opened from a link in a branch that is not Supply Chain. A note in the address still opens, for one from before the branch changed its type
  const hasSupply = useSupplyChain()
  const tab: ClaimTab = agreementId !== null || params.get(TAB_PARAM) === AGREEMENT_TYPE ? 'agreements' : creditId !== null || params.get(TAB_PARAM) === CREDIT_TYPE ? 'credits' : 'notes'

  const open = (next: Record<string, string>) => {
    setFlow(null)
    setParams(next)
  }
  const openPromo = (id: string) => open({ [PROMO_PARAM]: id })
  const openAgreement = (id: string) => open({ ...AGREEMENTS, [AGREEMENT_PARAM]: id })
  const openCredit = (id: string) => open({ ...CREDITS, [CREDIT_PARAM]: id })
  const claim = (agreement: Pick<Agreement, 'type' | 'id' | 'company_id'>) => setFlow({ start: claimStep(agreement), branchId: agreement.company_id })

  return (
    <DashboardLayout pageTitle={TITLE}>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        {promoId ? (
          <OpenPromo id={promoId} onBack={() => setParams(AGREEMENTS)} />
        ) : hasSupply === false ? (
          <SupplyOnlyNotice />
        ) : (
          <>
            <PageHeader isLabelShown title={TITLE} description="Tagihan ke supplier dan potongan untuk customer, di satu tempat." actionLabel="Buat" onAction={() => setFlow({ start: { name: 'menu' }, branchId: null })} />
            <ClaimTabs value={tab} onChange={(next) => setParams(TAB_PARAMS[next], { replace: true })} />
            {tab === 'credits' && (
              <ClaimPanel key="credits" itemLabel="credit note" stages={CREDIT_STAGES} types={CREDIT_TYPES} placeholder="Cari nomor, customer, atau SO..." options={creditNotesOptions} empty={NO_CREDITS}>
                {(rows, message) => <CreditNoteList notes={rows} message={message} onView={({ id }) => openCredit(id)} />}
              </ClaimPanel>
            )}
            {tab === 'agreements' && (
              <ClaimPanel key="agreements" itemLabel="kesepakatan" stages={AGREEMENT_STAGES} options={agreementsOptions} empty={NO_AGREEMENTS}>
                {(rows, message) => <AgreementList agreements={rows} message={message} onView={({ type, id }) => (type === 'promo' || type === 'bonus' ? openPromo(id) : openAgreement(id))} onClaim={claim} />}
              </ClaimPanel>
            )}
            {tab === 'notes' && (
              <ClaimPanel key="notes" itemLabel="debit note" stages={NOTE_STAGES} options={debitNotesOptions} empty={NO_NOTES}>
                {(rows, message) => <DebitNoteList notes={rows} message={message} onView={({ id }) => open({ [DETAIL_PARAM]: id })} />}
              </ClaimPanel>
            )}
          </>
        )}
      </div>
      {creditId && <CreditNoteDrawer key={creditId} noteId={creditId} onClose={() => setParams(CREDITS)} />}
      {noteId && !promoId && <DebitNoteDrawer key={noteId} noteId={noteId} onClose={() => setParams({})} />}
      {agreementId && <AgreementDrawer key={agreementId} id={agreementId} onClose={() => setParams(AGREEMENTS)} onClaim={({ kind, id, company_id }) => claim({ type: kind, id, company_id })} />}
      {flow && <CreateFlow {...flow} onClose={() => setFlow(null)} onNote={(id) => open({ [DETAIL_PARAM]: id })} onPromo={openPromo} onAgreement={openAgreement} onCredit={openCredit} />}
    </DashboardLayout>
  )
}

/** Takes the lists' place in a branch that only sells directly; the server refuses new notes there too */
function SupplyOnlyNotice() {
  return (
    <EmptyState
      icon={<Factory size={24} />}
      title="Debit & Credit Note hanya untuk cabang Supply Chain"
      description="Jenis usaha cabang ini Layanan & Penjualan. Kalau cabang ini juga memasok usaha lain, ubah menjadi Supply Chain atau Keduanya di menu Cabang."
    />
  )
}

function OpenPromo({ id, onBack }: { id: string; onBack: () => void }) {
  const { data: promo, isError } = useQuery(tradePromoDetailOptions(id))
  if (promo) return <PromoDetail promo={promo} onBack={onBack} />
  if (isError) return <DetailMissingNotice onClose={onBack} />
  return <p className="py-14 text-center text-sm text-[#6a7789]">Memuat promo...</p>
}
