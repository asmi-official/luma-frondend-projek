import { useAnswerSupplierOrder, type SupplierOrder } from '../../api/supplierOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { AgreementForm } from '../document/AgreementForm'

/** The supplier agrees to a purchase order, or says what has to be different */
export default function SupplierAnswerForm({ order }: { order: SupplierOrder }) {
  const answer = useAnswerSupplierOrder(order.id)
  return (
    <AgreementForm
      contact={order.supplier.contact}
      placeholder="Contoh: stok botol tinggal 300 pcs"
      maxLength={500}
      error={answer.isError ? getApiErrorMessage(answer.error, 'Jawaban gagal dikirim. Silakan coba lagi.') : null}
      isPending={answer.isPending}
      onAnswer={({ name, change }) => answer.mutateAsync({ name, change: change ?? undefined })}
    />
  )
}
