import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { BadgePercent, BanknoteArrowUp, ReceiptText, Tag } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { SupplierAgreement } from '../../api/supplierAgreement'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import { useSupplyChain } from '../../hooks/useSupplyChain'
import { OptionCard } from '../claim/OptionCard'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import PanelButton from '../global/PanelButton'
import SalesOrderOnlyNote from '../global/SalesOrderOnlyNote'
import { CreditFlow } from '../credit-note/CreditFlow'
import { SupplierAgreementForm } from '../supplier-agreement/SupplierAgreementForm'
import { PromoForm } from '../trade-promo/PromoForm'
import { ClaimCost, PickCost } from './PickCost'
import { PickOrder } from './PickOrder'
import { ClaimPromo, PickPromo } from './PickPromo'
import { PriceClaimForm } from './PriceClaimForm'

export type CreateStep =
  | { name: 'menu' | 'reason' | 'credit' | 'new-promo' | 'pick-promo' | 'pick-order' | 'pick-cost' }
  | { name: 'new-agreement'; kind: SupplierAgreement['kind'] }
  | { name: 'claim-promo'; id: string }
  | { name: 'claim-price'; id: string }
  | { name: 'claim-cost'; id: string | null }

type CreateFlowProps = {
  start: CreateStep
  /** Of what it starts from; null = the branch of the sidebar, or one that is picked first */
  branchId: string | null
  onClose: () => void
  onNote: (id: string) => void
  onPromo: (id: string) => void
  onAgreement: (id: string) => void
  onCredit: (id: string) => void
}

/** Everything that can be made in this menu, one panel after another, so nobody has to go to another menu */
export function CreateFlow({ start, branchId: startBranchId, onClose, onNote, onPromo, onAgreement, onCredit }: CreateFlowProps) {
  const { branches, activeBranch } = useActiveBranch()
  const [step, setStep] = useState(start)
  const [picked, setPicked] = useState<string | null>(startBranchId)
  const branchId = picked ?? activeBranch?.id ?? branches[0]?.id
  if (!branchId) return null
  const onCreated = ({ id }: { id: string }) => onNote(id)

  switch (step.name) {
    case 'new-promo':
      return <PromoForm branchId={branchId} promo={null} onClose={onClose} onSaved={({ id }) => onPromo(id)} />
    case 'new-agreement':
      return <SupplierAgreementForm kind={step.kind} branchId={branchId} agreement={null} onClose={onClose} onSaved={({ id }) => onAgreement(id)} />
    case 'pick-promo':
      return <PickPromo branchId={branchId} onClose={onClose} onPick={(id) => setStep({ name: 'claim-promo', id })} onAdd={() => setStep({ name: 'new-promo' })} />
    case 'pick-order':
      return <PickOrder branchId={branchId} onClose={onClose} onPick={(id) => setStep({ name: 'claim-price', id })} onAdd={() => setStep({ name: 'new-agreement', kind: 'price' })} />
    case 'pick-cost':
      return <PickCost branchId={branchId} onClose={onClose} onPick={(id) => setStep({ name: 'claim-cost', id })} onAdd={() => setStep({ name: 'new-agreement', kind: 'cost' })} />
    case 'claim-promo':
      return <ClaimPromo promoId={step.id} onClose={onClose} onCreated={onCreated} />
    case 'claim-price':
      return <PriceClaimForm branchId={branchId} orderId={step.id} note={null} onClose={onClose} onSent={onCreated} />
    case 'claim-cost':
      return <ClaimCost branchId={branchId} agreementId={step.id} onClose={onClose} onCreated={onCreated} />
    case 'reason':
      return <Reason onStep={setStep} onClose={onClose} />
    case 'credit':
      return <CreditFlow branchId={branchId} onClose={onClose} onSaved={({ id }) => onCredit(id)} />
    default:
      return (
        <CreateMenu onStep={setStep} onClose={onClose}>
          {!activeBranch && branches.length > 1 && (
            <LabeledField label="Untuk cabang">
              <TextField select value={branchId} onChange={(event) => setPicked(event.target.value)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { 'aria-label': 'Untuk cabang' } }}>
                {branches.map((branch) => <MenuItem key={branch.id} value={branch.id} sx={{ fontSize: '14px' }}>{branchLabel(branch)}</MenuItem>)}
              </TextField>
            </LabeledField>
          )}
        </CreateMenu>
      )
  }
}

type StepProps = { onStep: (step: CreateStep) => void; onClose: () => void }

const HEADING = 'text-xs font-semibold tracking-wide text-[#6a7789] uppercase'

function CreateMenu({ onStep, onClose, children }: StepProps & { children: ReactNode }) {
  const hasSales = useSupplyChain()
  return (
    <DrawerPanel open onClose={onClose} title="Mau buat apa?" footer={<PanelButton isOutlined onClick={onClose}>Batal</PanelButton>}>
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        {children}
        <h3 className={HEADING}>Potongan untuk customer</h3>
        <OptionCard isMain disabled={!hasSales} icon={ReceiptText} title="Credit Note" description="Harga kemahalan, potongan menyusul, atau biaya" onClick={() => onStep({ name: 'credit' })} />
        {hasSales === false && <SalesOrderOnlyNote choice="Credit note" />}
        <h3 className={`mt-2 border-t border-[#ebedf1] pt-5 ${HEADING}`}>Tagih ke supplier</h3>
        <OptionCard icon={ReceiptText} title="Debit Note" description="Dari promo, bonus, salah harga, atau biaya" onClick={() => onStep({ name: 'reason' })} />
        <h3 className={`mt-2 border-t border-[#ebedf1] pt-5 ${HEADING}`}>Kesepakatan baru, disetujui supplier dulu</h3>
        <OptionCard disabled={!hasSales} icon={BadgePercent} title="Promo atau Bonus" description="Potongan atau barang gratis yang ditanggung supplier" onClick={() => onStep({ name: 'new-promo' })} />
        {hasSales === false && <SalesOrderOnlyNote choice="Promo dan bonus" />}
        <OptionCard icon={Tag} title="Harga" description="Harga sepakat, terisi sendiri di PO" onClick={() => onStep({ name: 'new-agreement', kind: 'price' })} />
        <OptionCard icon={BanknoteArrowUp} title="Biaya" description="Biaya yang ditanggung supplier, misalnya ongkir" onClick={() => onStep({ name: 'new-agreement', kind: 'cost' })} />
      </div>
    </DrawerPanel>
  )
}

function Reason({ onStep, onClose }: StepProps) {
  // A promo is used by customers in Sales Orders
  const hasSales = useSupplyChain()
  return (
    <DrawerPanel open onClose={onClose} title="Buat Debit Note" footer={<PanelButton isOutlined onClick={onClose}>Batal</PanelButton>}>
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        <h3 className="text-sm font-semibold text-[#20242d]">Kenapa ditagih ke supplier?</h3>
        <OptionCard disabled={!hasSales} icon={BadgePercent} title="Promo atau Bonus" description="Promo yang sudah dipakai di Sales Order" onClick={() => onStep({ name: 'pick-promo' })} />
        {hasSales === false && <SalesOrderOnlyNote choice="Promo dan bonus" />}
        <OptionCard icon={Tag} title="Salah Harga" description="Harga di PO lebih mahal dari kesepakatan" onClick={() => onStep({ name: 'pick-order' })} />
        <OptionCard icon={BanknoteArrowUp} title="Biaya Pengganti" description="Kamu membayar dulu biaya yang ditanggung supplier" onClick={() => onStep({ name: 'pick-cost' })} />
        <InfoNote title="Bukan di sini">Barang rusak tetap di Return. Barang kurang atau ditolak dicatat saat Terima Barang.</InfoNote>
      </div>
    </DrawerPanel>
  )
}
