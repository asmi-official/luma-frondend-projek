import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { customerCreditOptions, customerDebtOptions, DEBTS_QUERY_KEY, saveCustomerCredit, type CustomerCredit } from '../../api/debt'
import { useChangingMutation } from '../../hooks/useChangingMutation'
import { applyFieldErrors } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import CountInput from '../global/CountInput'
import DrawerPanel from '../global/DrawerPanel'
import FactList from '../global/FactList'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import { DEFAULT_TEMPO_DAYS } from '../payment-terms/terms'

const ALLOWED = [
  { value: 'no', label: 'Tidak' },
  { value: 'yes', label: 'Boleh' },
]

type CreditFormProps = { customer: { phone: string; name: string }; onClose: () => void }

/** How much a customer may owe. Only opened for the Owner */
export function CreditForm({ customer, onClose }: CreditFormProps) {
  const { data: credit, isError } = useQuery(customerCreditOptions(customer.phone))
  if (credit) return <LoadedForm customer={customer} credit={credit} onClose={onClose} />
  return (
    <DrawerPanel open onClose={onClose} title="Batas Hutang" description={customer.phone} width={480}>
      <p className="px-6 py-14 text-center text-sm text-[#6a7789]">{isError ? 'Batas hutang gagal dimuat. Periksa nomor WhatsApp-nya.' : 'Memuat batas hutang...'}</p>
    </DrawerPanel>
  )
}

type Errors = { credit_limit?: string; tempo_days?: string; root?: string }

function LoadedForm({ customer, credit, onClose }: CreditFormProps & { credit: CustomerCredit }) {
  // Somebody without a limit is opened here to get one
  const [isAllowed, setIsAllowed] = useState(true)
  const [limit, setLimit] = useState<number | null>(credit.credit_limit || null)
  const [days, setDays] = useState(credit.tempo_days ?? DEFAULT_TEMPO_DAYS)
  const [errors, setErrors] = useState<Errors>({})
  const save = useChangingMutation([DEBTS_QUERY_KEY], saveCustomerCredit, onClose)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // This drawer can be opened from inside the form of a Sales Order, which must not be sent along
    event.stopPropagation()
    if (isAllowed && !limit) return setErrors({ credit_limit: 'Batas hutang wajib diisi' })
    setErrors({})
    save.mutate(
      { phone: credit.phone, customer_name: customer.name || credit.phone, credit_limit: isAllowed ? limit! : 0, tempo_days: days || DEFAULT_TEMPO_DAYS },
      {
        onError: (error) => {
          const message = applyFieldErrors(error, (field, text) => {
            if (field !== 'credit_limit' && field !== 'tempo_days') return false
            setErrors((current) => ({ ...current, [field]: text }))
            return true
          })
          if (message) setErrors({ root: message })
        },
      },
    )
  }

  return (
    <FormDrawer open onClose={onClose} title="Batas Hutang" width={480} onSubmit={handleSubmit} submitLabel={save.isPending ? 'Menyimpan...' : 'Simpan'} isSaving={save.isPending}>
      <FormErrorMessage message={errors.root ?? null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{[customer.name, credit.phone].filter(Boolean).join(', ')}</p>
      <LabeledField label="Boleh berhutang?">
        <SegmentedChoice label="Boleh berhutang?" options={ALLOWED} value={isAllowed ? 'yes' : 'no'} onChange={(value) => setIsAllowed(value === 'yes')} />
      </LabeledField>
      {isAllowed ? (
        <>
          <LabeledField label="Batas hutang" error={errors.credit_limit} hint={credit.used > 0 ? `Sekarang terpakai ${formatRupiahWithPrefix(credit.used)}.` : undefined}>
            <RupiahInput label="Batas hutang" placeholder="0" value={limit} onChange={setLimit} hasError={Boolean(errors.credit_limit)} />
          </LabeledField>
          <LabeledField label="Jatuh tempo bawaan" error={errors.tempo_days} hint="Terisi sendiri di pesanan berikutnya, dan masih bisa diganti.">
            <CountInput label="Jatuh tempo bawaan" unit="hari" max={365} value={days} onChange={setDays} hasError={Boolean(errors.tempo_days)} />
          </LabeledField>
        </>
      ) : (
        <InfoNote>Pesanan berikutnya harus lunas, atau DP yang sisanya dibayar sebelum dikirim. Tagihan yang sudah berjalan tidak berubah.</InfoNote>
      )}
      <History phone={credit.phone} />
      <InfoNote title="Dikenali dari nomor WhatsApp">Batas ini berlaku untuk semua pesanan dari nomor itu, di semua cabang.</InfoNote>
    </FormDrawer>
  )
}

/** What the Owner weighs before lending. Nothing for somebody without an order */
function History({ phone }: { phone: string }) {
  const { data } = useQuery({ ...customerDebtOptions(phone), retry: false })
  if (!data) return null
  const { paid_orders, paid_total, late_orders, written_off } = data.history
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm font-semibold text-[#20242d]">Riwayat customer ini</p>
      <FactList
        facts={[
          ['Pesanan lunas', `${paid_orders} kali`],
          ['Total belanja', formatRupiahWithPrefix(paid_total)],
          ['Pernah telat', late_orders > 0 ? `${late_orders} kali` : 'Tidak pernah'],
          ...(written_off > 0 ? [['Tidak bisa ditagih', `${written_off} kali`] as [string, string]] : []),
        ]}
      />
    </div>
  )
}
