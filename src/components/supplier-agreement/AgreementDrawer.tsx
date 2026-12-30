import { useQuery } from '@tanstack/react-query'
import { Pencil, ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { stopSupplierAgreement, supplierAgreementOptions, type SupplierAgreement } from '../../api/supplierAgreement'
import DrawerPanel from '../global/DrawerPanel'
import EvidencePhoto from '../global/EvidencePhoto'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import WarningNote from '../global/WarningNote'
import { ClaimTypePill } from '../claim/ClaimTypePill'
import { AgreementDocument } from './AgreementDocument'
import { agreementPills, describeAgreement } from './agreementText'
import { SupplierAgreementForm } from './SupplierAgreementForm'
import { useAgreementAction } from './useAgreementAction'

type AgreementDrawerProps = { id: string; onClose: () => void; onClaim: (agreement: SupplierAgreement) => void }

/** One agreed price or cost, with what can still be done with it */
export function AgreementDrawer({ id, onClose, onClaim }: AgreementDrawerProps) {
  const { data: agreement, isError } = useQuery(supplierAgreementOptions(id))
  const [step, setStep] = useState<'edit' | 'stop' | null>(null)
  const stop = useAgreementAction(stopSupplierAgreement)
  const close = () => setStep(null)

  if (!agreement) {
    return (
      <DrawerPanel open onClose={onClose} title="Kesepakatan">
        <p className="py-14 text-center text-sm text-[#6a7789]">{isError ? 'Kesepakatan ini tidak bisa dibuka. Mungkin sudah tidak ada, atau cabangnya bukan cabangmu.' : 'Memuat kesepakatan...'}</p>
      </DrawerPanel>
    )
  }

  const { status, kind, change_request, supplier_name } = agreement
  const isOfficial = status === 'active'
  const isOver = status === 'stopped' || status === 'cancelled' || agreement.period === 'ended'
  const isPrice = kind === 'price'

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={isPrice ? 'Kesepakatan Harga' : agreement.name}
        description={`${agreement.agreement_no}, ${supplier_name}`}
        headerExtra={
          <div className="flex flex-wrap gap-1.5 pt-1">
            <ClaimTypePill type={kind} />
            {agreementPills(agreement).map(({ label, tone }) => <StatusPill key={label} tone={tone}>{label}</StatusPill>)}
          </div>
        }
        footer={
          isOfficial ? (
            <PanelButton icon={<ReceiptText size={18} />} onClick={() => onClaim(agreement)}>Buat Debit Note</PanelButton>
          ) : (
            !isOver && (
              <PanelButton icon={<Pencil size={18} />} onClick={() => setStep('edit')}>
                {status === 'draft' ? 'Ubah atau Kirim' : status === 'revising' ? 'Ubah dan Kirim Lagi' : 'Ubah'}
              </PanelButton>
            )
          )
        }
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          {change_request && <WarningNote title={`${change_request.by}, ${supplier_name}:`}>“{change_request.text}”</WarningNote>}
          {status === 'proposed' && <InfoNote title="Menunggu supplier setuju">Supplier menyetujuinya lewat link di WhatsApp. Sebelum itu belum berlaku.</InfoNote>}
          <FactList facts={describeAgreement(agreement)} />
          {agreement.proof_url && <EvidencePhoto url={agreement.proof_url} title="Bukti kesepakatan" />}
          <AgreementDocument agreement={agreement} />
          {isOfficial && <InfoNote title="Isinya terkunci">{isPrice ? 'Kalau harganya berubah, buat kesepakatan baru. PO lama tetap memakai harga yang berlaku di tanggal PO-nya.' : 'Kalau ada yang berubah, hentikan ini lalu buat yang baru.'}</InfoNote>}
          {!isOver && (
            <button type="button" onClick={() => setStep('stop')} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              {isOfficial ? 'Hentikan Kesepakatan' : 'Batalkan Kesepakatan'}
            </button>
          )}
        </div>
      </DrawerPanel>
      {step === 'edit' && <SupplierAgreementForm kind={kind} branchId={agreement.company_id} agreement={agreement} onClose={close} onSaved={close} />}
      {step === 'stop' && (
        <ReasonForm
          title={isOfficial ? 'Hentikan Kesepakatan Ini?' : 'Batalkan Kesepakatan Ini?'}
          subtitle={agreement.agreement_no}
          submitLabel={isOfficial ? 'Ya, Hentikan' : 'Ya, Batalkan'}
          placeholder="Contoh: harganya sudah berubah"
          hint={isOfficial ? `Supplier dikabari. ${isPrice ? 'PO' : 'Pengeluaran'} sebelum hari ini tetap bisa ditagih.` : 'Tersimpan bersama kesepakatan ini.'}
          onSend={(reason) => stop.mutateAsync({ id, reason })}
          onClose={close}
        />
      )}
    </>
  )
}
