import { BadgePercent, Receipt, Tags } from 'lucide-react'
import type { CreditType } from '../../api/creditNote'
import { OptionCard } from '../claim/OptionCard'
import DrawerPanel from '../global/DrawerPanel'
import PanelButton from '../global/PanelButton'
import { CREDIT_REASONS } from './creditNoteText'

const ICONS = { price: Tags, discount: BadgePercent, cost: Receipt }

/** Where else the money of a customer is settled, so there are not two ways for one thing */
const ELSEWHERE: [string, string][] = [
  ['Barang rusak atau tidak bisa dikirim', 'Return'],
  ['Bonus atau potongan dari supplier di PO', 'Bagikan di PO'],
  ['Customer belum setuju invoice-nya', 'Ubah SO-nya'],
  ['Barang diterima kurang', 'Delivery Order'],
]

export function CreditReason({ onPick, onClose }: { onPick: (type: CreditType) => void; onClose: () => void }) {
  return (
    <DrawerPanel open onClose={onClose} title="Buat Credit Note" footer={<PanelButton isOutlined onClick={onClose}>Batal</PanelButton>}>
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        <h3 className="text-sm font-semibold text-[#20242d]">Kenapa customer dapat potongan?</h3>
        {(Object.keys(CREDIT_REASONS) as CreditType[]).map((type) => (
          <OptionCard key={type} icon={ICONS[type]} {...CREDIT_REASONS[type]} onClick={() => onPick(type)} />
        ))}
        <section className="mt-2 flex flex-col gap-2 rounded-xl border border-[#ebedf1] px-4 py-3 text-[13px] leading-[1.5]">
          <h4 className="text-sm font-semibold text-[#20242d]">Bukan di sini</h4>
          {ELSEWHERE.map(([what, where]) => (
            <p key={what} className="flex justify-between gap-3">
              <span className="text-[#6a7789]">{what}</span>
              <span className="shrink-0 font-semibold text-[#4e5bd6]">{where}</span>
            </p>
          ))}
        </section>
      </div>
    </DrawerPanel>
  )
}
