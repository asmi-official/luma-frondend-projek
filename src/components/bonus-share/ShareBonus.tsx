import { useState, type FormEvent } from 'react'
import { shareBonus, type PurchaseBonus, type ShareTarget } from '../../api/bonusShare'
import type { PurchaseOrder } from '../../api/purchaseOrder'
import type { SalesOrder } from '../../api/salesOrder'
import { applyFieldErrors } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import CountInput from '../global/CountInput'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import { ShareCustomerField, type ShareCustomer } from './ShareCustomerField'
import { ShareOrderField } from './ShareOrderField'
import { useShareAction } from './useShareAction'

type Errors = { target?: string; customer_name?: string; customer_phone?: string; root?: string }

/** Gives a part of what is left to one Sales Order, or keeps it for a customer */
export function ShareBonus({ order, bonus, onClose }: { order: PurchaseOrder; bonus: PurchaseBonus; onClose: () => void }) {
  const [kind, setKind] = useState<'order' | 'customer'>('order')
  const [target, setTarget] = useState<SalesOrder | null>(null)
  const [customer, setCustomer] = useState<ShareCustomer>({ name: '', phone: '' })
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [amount, setAmount] = useState<number | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const share = useShareAction(shareBonus, onClose)

  const items = bonus.items.filter(({ rest }) => rest >= 1)
  const isPaid = kind === 'order' && Boolean(target?.paid_at)
  const discount = isPaid ? 0 : (amount ?? 0)

  const readTarget = (): ShareTarget | null => {
    if (kind === 'order') {
      if (target) return { sales_order_id: target.id }
      setErrors({ target: 'Pilih Sales Order-nya' })
      return null
    }
    const { name, phone } = customer
    if (name.trim() && phone.trim()) return { customer_name: name.trim(), customer_phone: phone.trim() }
    setErrors(name.trim() ? { customer_phone: 'Nomor WhatsApp wajib diisi' } : { customer_name: 'Customer wajib diisi' })
    return null
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setErrors({})
    const to = readTarget()
    if (!to) return
    const shared = items.map(({ item_id }) => ({ item_id, quantity: quantities[item_id] ?? 0 })).filter(({ quantity }) => quantity > 0)
    if (shared.length === 0 && discount === 0) return setErrors({ root: 'Isi jumlah barang atau potongan yang dibagikan' })
    share.mutate(
      { id: order.id, ...to, items: shared, amount: discount },
      {
        onError: (error) => {
          const root = applyFieldErrors(error, (field, message) => {
            if (field !== 'customer_name' && field !== 'customer_phone') return false
            setErrors({ [field]: message })
            return true
          })
          if (root) setErrors({ root })
        },
      },
    )
  }

  return (
    <FormDrawer open onClose={onClose} title="Bagikan Bonus" width={520} onSubmit={handleSubmit} submitLabel={share.isPending ? 'Membagikan...' : 'Bagikan'} isSaving={share.isPending}>
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{order.po_no}, {order.supplier_name}</p>
      <LabeledField label="Berikan ke">
        <SegmentedChoice
          label="Berikan ke"
          options={[{ value: 'order', label: 'Sales Order' }, { value: 'customer', label: 'Customer' }]}
          value={kind}
          onChange={(next) => {
            setErrors({})
            setKind(next)
          }}
        />
      </LabeledField>
      {kind === 'order' ? <ShareOrderField branchId={order.company?.id ?? ''} order={target} onChange={setTarget} error={errors.target} /> : <ShareCustomerField customer={customer} onChange={setCustomer} errors={errors} />}
      {items.map(({ item_id, name, unit, rest }) => (
        <LabeledField key={item_id} label={name} isOptional hint={`Belum dibagikan ${formatQuantity(rest)} ${unit}`}>
          <CountInput label={`Jumlah ${name}`} unit={unit} max={Math.floor(rest)} value={quantities[item_id] ?? 0} onChange={(quantity) => setQuantities({ ...quantities, [item_id]: quantity })} />
        </LabeledField>
      ))}
      {bonus.discount.rest > 0 && !isPaid && (
        <LabeledField label="Potongan harga" isOptional hint={`Belum dibagikan ${formatRupiahWithPrefix(bonus.discount.rest)}`}>
          <RupiahInput label="Potongan harga" placeholder="0" value={amount} onChange={(next) => setAmount(next === null ? null : Math.min(next, bonus.discount.rest))} />
        </LabeledField>
      )}
      {bonus.discount.rest > 0 && isPaid && <InfoNote title="SO ini sudah lunas">Barang bonus masih bisa ditambahkan. Untuk potongan uang, pilih Customer supaya dipakai di SO berikutnya.</InfoNote>}
      <ShareNote kind={kind} hasDiscount={discount > 0} />
      <FormErrorMessage message={errors.root ?? null} />
    </FormDrawer>
  )
}

function ShareNote({ kind, hasDiscount }: { kind: 'order' | 'customer'; hasDiscount: boolean }) {
  if (kind === 'customer') return <InfoNote title="Disimpan untuk customer ini">Muncul sendiri saat membuat SO atau menerima pesanan customer itu.</InfoNote>
  return (
    <InfoNote title="Customer hanya melihat bonusnya">
      Nama supplier dan nomor PO tidak ikut di invoice. Stoknya berkurang saat surat jalan terbit.{hasDiscount && ' Total SO berubah, jadi kirim ulang invoice-nya ke customer.'}
    </InfoNote>
  )
}
