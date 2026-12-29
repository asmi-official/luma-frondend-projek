import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import type { CustomerCredit } from '../../api/debt'
import { useAccess } from '../../hooks/useAccess'
import { CreditForm } from '../debts/CreditForm'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'

type CreditCheckProps = {
  customer: { phone: string; name: string }
  credit: CustomerCredit
  /** What this order adds to the debt */
  debt: number
}

/** Whether the customer may owe this much. Only the Owner can change the answer */
export function CreditCheck({ customer, credit, debt }: CreditCheckProps) {
  const { isOwner } = useAccess()
  const [isEditing, setIsEditing] = useState(false)
  const { credit_limit, used } = credit
  const left = credit_limit - used - debt
  const name = customer.name || 'Customer ini'

  return (
    <>
      {credit_limit > 0 && <MoneySummary rows={[['Batas hutang customer', credit_limit], ['Sudah terpakai', used], ['Pesanan ini', debt]]} total={left < 0 ? ['Melebihi batas', -left] : ['Sisa batas', left]} />}
      {left < 0 && (
        <div role="alert" className="flex w-full items-start gap-3 rounded-xl border border-[#f1d8c5] bg-[#fff4e8] p-4 text-[13px] leading-[1.5] text-[#8a5a3c]">
          <CircleAlert size={18} className="mt-px shrink-0" />
          <div className="min-w-0 break-words">
            <p className="font-semibold">{credit_limit === 0 ? `${name} belum punya batas hutang.` : `Hutang ${name} jadi melebihi batasnya.`}</p>
            <p>{isOwner ? 'Anda bisa mengaturnya sekarang, atau pilih cara bayar lain.' : 'Hanya Owner yang bisa mengaturnya, di menu Hutang Piutang.'}</p>
            {isOwner && (
              <button type="button" onClick={() => setIsEditing(true)} className="pt-1 font-semibold text-[#4e5bd6]">
                {credit_limit === 0 ? 'Beri Batas Hutang' : 'Ubah Batas Hutang'}
              </button>
            )}
          </div>
        </div>
      )}
      {left < 0 ? (
        <InfoNote title="Yang tetap bisa dipilih">Lunas, atau DP yang sisanya dibayar sebelum dikirim.</InfoNote>
      ) : (
        <InfoNote title="Barang dikirim sebelum lunas">Yang belum dibayar tercatat di Hutang Piutang, dan customer diingatkan lewat WhatsApp.</InfoNote>
      )}
      {isEditing && <CreditForm customer={customer} onClose={() => setIsEditing(false)} />}
    </>
  )
}

