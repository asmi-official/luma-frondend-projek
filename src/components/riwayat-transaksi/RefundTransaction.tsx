import TextField from '@mui/material/TextField'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Undo2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CASHIER_SHIFTS_QUERY_KEY } from '../../api/cashierShift'
import { INVENTORY_BATCHES_QUERY_KEY } from '../../api/inventoryBatch'
import { PRODUCTS_QUERY_KEY } from '../../api/product'
import { refundTransaction, TRANSACTIONS_QUERY_KEY } from '../../api/transaction'
import { getApiErrorMessage } from '../../lib/apiError'
import { PAYMENT_METHOD_LABELS } from '../../pages/kasir/types'
import type { Transaction } from '../../pages/riwayat-transaksi/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import MadeQuestion from '../global/MadeQuestion'

const FORM_ID = 'refund-transaction'
const REASON_MAX_LENGTH = 200

/** What happens to the customer's money: Luma never sends it back by itself */
function moneyNote({ method, total, isTest, salesOrderId, lines }: Transaction) {
  if (isTest) return 'Ini transaksi tes, jadi tidak ada uang yang perlu dikembalikan.'
  const amount = formatRupiahWithPrefix(total)
  if (salesOrderId) return `Kembalikan ${amount} ke pelanggan sendiri, karena uangnya tidak ditarik otomatis. Sales Order-nya tetap jalan, karena sudah lunas dari pembayaran lain.`
  // What is made to order has no stock of its own; the question below settles its materials
  const stock = lines.some(({ madeToOrder }) => !madeToOrder) ? ' Stok produknya kembali otomatis.' : ''
  return method === 'cash'
    ? `Ambil ${amount} dari laci dan kembalikan ke pelanggan.${stock}`
    : `Kembalikan ${amount} ke pelanggan sendiri, karena uang ${PAYMENT_METHOD_LABELS[method]} tidak ditarik otomatis dari Midtrans.${stock}`
}

type RefundTransactionProps = {
  transaction: Transaction
  onRefunded: (transaction: Transaction) => void
}

/** "Batalkan Transaksi" for a paid sale, always with a reason */
export function RefundTransaction({ transaction, onRefunded }: RefundTransactionProps) {
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState('')
  // A test never used any materials
  const madeNames = transaction.isTest ? [] : transaction.lines.filter(({ madeToOrder }) => madeToOrder).map(({ name }) => name)
  const [isMade, setIsMade] = useState<boolean | null>(null)
  const isComplete = reason.trim() !== '' && (madeNames.length === 0 || isMade !== null)
  const refund = useMutation({
    mutationFn: refundTransaction,
    onSuccess: (latest) => {
      setIsOpen(false)
      onRefunded(latest)
    },
    onSettled: () =>
      [TRANSACTIONS_QUERY_KEY, PRODUCTS_QUERY_KEY, INVENTORY_BATCHES_QUERY_KEY, CASHIER_SHIFTS_QUERY_KEY].forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isComplete) refund.mutate({ id: transaction.id, reason: reason.trim(), is_made: isMade ?? undefined })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#f2c7ce] bg-white text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]"
      >
        <Undo2 size={16} />
        Batalkan Transaksi
      </button>

      <DialogPanel
        open={isOpen}
        onClose={() => setIsOpen(false)}
        width={460}
        title="Batalkan Transaksi?"
        subtitle={transaction.number}
        footer={
          <DialogActions
            formId={FORM_ID}
            submitLabel="Ya, Batalkan"
            pendingLabel="Membatalkan..."
            isPending={refund.isPending}
            isDisabled={!isComplete}
            isDanger
            onCancel={() => setIsOpen(false)}
          />
        }
      >
        <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 sm:px-7 sm:py-5">
          <FormErrorMessage message={refund.isError ? getApiErrorMessage(refund.error, 'Transaksi gagal dibatalkan. Silakan coba lagi.') : null} />
          <p className="rounded-xl border border-[#f1d8c5] bg-[#fff4e8] px-4 py-3 text-xs leading-[1.5] text-[#8a5a3c]">{moneyNote(transaction)}</p>
          <div className="flex flex-col gap-2">
            <FieldLabel required hint="Tercatat bersama nama Anda dan tidak bisa diubah lagi.">
              Alasan
            </FieldLabel>
            <TextField
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Contoh: salah pilih produk"
              multiline
              minRows={2}
              autoFocus
              fullWidth
              sx={dialogInputSx}
              slotProps={{ htmlInput: { maxLength: REASON_MAX_LENGTH, 'aria-label': 'Alasan pembatalan' } }}
            />
          </div>
          {madeNames.length > 0 && <MadeQuestion names={madeNames} value={isMade} onChange={setIsMade} />}
        </form>
      </DialogPanel>
    </>
  )
}
