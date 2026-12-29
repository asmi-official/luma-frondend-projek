import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { customerDebtOptions, type CustomerDebt } from '../../api/debt'
import { useAccess } from '../../hooks/useAccess'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import { BillCard } from './BillCard'
import { CreditForm } from './CreditForm'

/** What one customer owes over all their orders, and how much they may owe */
export function CustomerDebtDrawer({ phone, onClose }: { phone: string; onClose: () => void }) {
  const { data: customer, isError } = useQuery(customerDebtOptions(phone))
  const { isOwner } = useAccess()
  const [isEditing, setIsEditing] = useState(false)

  return (
    <>
      <DrawerPanel open onClose={onClose} title={customer?.name ?? 'Customer'} description={phone} width={520}>
        {customer ? (
          <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
            <CreditUse customer={customer} />
            {isOwner && (
              <div className="flex">
                <PanelButton isOutlined onClick={() => setIsEditing(true)}>
                  {customer.credit_limit > 0 ? 'Ubah Batas Hutang' : 'Beri Batas Hutang'}
                </PanelButton>
              </div>
            )}
            {customer.bills.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-[#6a7789]">Tidak ada tagihan yang belum lunas.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {customer.bills.map((bill) => (
                  <BillCard key={bill.id} bill={bill} />
                ))}
              </ul>
            )}
            {customer.bills.length > 0 && <InfoNote>Customer diingatkan otomatis lewat WhatsApp: 3 hari sebelum jatuh tempo, di harinya, sehari sesudahnya, lalu tiap 7 hari. Selama ada yang telat, DO berikutnya ditahan.</InfoNote>}
          </div>
        ) : (
          <p className="px-6 py-14 text-center text-sm text-[#6a7789]">{isError ? 'Data customer gagal dimuat. Silakan coba lagi.' : 'Memuat data customer...'}</p>
        )}
      </DrawerPanel>
      {isEditing && customer && <CreditForm customer={customer} onClose={() => setIsEditing(false)} />}
    </>
  )
}

function CreditUse({ customer: { credit_limit, used } }: { customer: CustomerDebt }) {
  const share = credit_limit > 0 ? Math.min(100, (used / credit_limit) * 100) : used > 0 ? 100 : 0
  return (
    <section className="flex flex-col gap-2.5 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <div className="flex justify-between gap-4">
        <span className="text-[#6a7789]">Batas hutang</span>
        <span className="font-semibold text-[#20242d]">{credit_limit > 0 ? formatRupiahWithPrefix(credit_limit) : 'Tidak boleh berhutang'}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-[#6a7789]">Terpakai</span>
        <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(used)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#eceefb]">
        <div className={`h-full rounded-full ${used > credit_limit ? 'bg-[#d1293d]' : 'bg-[#4e5bd6]'}`} style={{ width: `${share}%` }} />
      </div>
    </section>
  )
}
