import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { FormField } from '../global/FormSection'
import { textFieldSx } from '../global/inputStyles'
import ModalShell from '../global/ModalShell'
import { KasirPaymentModalHeader } from './KasirPaymentModalHeader'

type KasirCardModalProps = {
  total: number
  onBack: () => void
  onConfirm: () => void
  isProcessing?: boolean
}

const digitsOnly = (text: string) => text.replace(/\D/g, '')

/** "4111111111111111" -> "4111 1111 1111 1111" */
const formatCardNumber = (text: string) => digitsOnly(text).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')

/** "1228" -> "12/28" */
const formatExpiry = (text: string) => {
  const digits = digitsOnly(text).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** MM/YY with a real month, not before the current month */
function isValidExpiry(value: string) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const now = new Date()
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1)
}

/**
 * "Bayar via Kartu": card number, expiry, CVV and holder name. Mount it only while open so the form starts empty.
 * The card details stay in this form and are dropped on close; a real integration must hand them to the payment gateway
 * (Midtrans card tokenization) and never send or store them on Luma's own server.
 */
export function KasirCardModal({ total, onBack, onConfirm, isProcessing = false }: KasirCardModalProps) {
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [holderName, setHolderName] = useState('')

  const cardDigits = digitsOnly(cardNumber).length
  const isExpiryComplete = expiry.length === 5
  const errors = {
    cardNumber: cardDigits > 0 && cardDigits < 13 ? 'Nomor kartu minimal 13 digit' : undefined,
    expiry: isExpiryComplete && !isValidExpiry(expiry) ? 'Tanggal tidak valid atau sudah lewat' : undefined,
  }
  const errorText = (message: string | undefined) =>
    message ? <span className="text-[#d1293d]">{message}</span> : undefined
  const isValid =
    cardDigits >= 13 && isValidExpiry(expiry) && cvv.length >= 3 && holderName.trim().length > 0

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (isValid && !isProcessing) onConfirm()
  }

  return (
    <ModalShell open>
      <form onSubmit={submit}>
        <KasirPaymentModalHeader
          title="Bayar via Kartu"
          description="Debit / Kredit Visa, Mastercard, JCB"
          onBack={onBack}
        />

        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <FormField label="Nomor Kartu" helperText={errorText(errors.cardNumber)}>
            <TextField
              fullWidth
              size="small"
              value={cardNumber}
              onChange={(event) => setCardNumber(formatCardNumber(event.target.value))}
              placeholder="0000 0000 0000 0000"
              error={Boolean(errors.cardNumber)}
              autoFocus
              slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'cc-number', 'aria-label': 'Nomor Kartu' } }}
              sx={textFieldSx}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Berlaku Hingga" helperText={errorText(errors.expiry)}>
              <TextField
                fullWidth
                size="small"
                value={expiry}
                onChange={(event) => setExpiry(formatExpiry(event.target.value))}
                placeholder="MM/YY"
                error={Boolean(errors.expiry)}
                slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'cc-exp', 'aria-label': 'Berlaku Hingga' } }}
                sx={textFieldSx}
              />
            </FormField>
            <FormField label="CVV">
              <TextField
                fullWidth
                size="small"
                type="password"
                value={cvv}
                onChange={(event) => setCvv(digitsOnly(event.target.value).slice(0, 4))}
                placeholder="***"
                slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'cc-csc', 'aria-label': 'CVV' } }}
                sx={textFieldSx}
              />
            </FormField>
          </div>

          <FormField label="Nama Pemegang Kartu">
            <TextField
              fullWidth
              size="small"
              value={holderName}
              onChange={(event) => setHolderName(event.target.value)}
              placeholder="Nama pemegang sesuai kartu"
              slotProps={{ htmlInput: { autoComplete: 'cc-name', 'aria-label': 'Nama Pemegang Kartu' } }}
              sx={textFieldSx}
            />
          </FormField>

          <div className="flex items-center justify-between rounded-xl bg-[#f7f8fc] px-4 py-3 leading-[1.4]">
            <span className="text-sm text-[#8f99a7]">Total Tagihan</span>
            <span className="text-base font-semibold text-[#4e5bd6]">{formatRupiahWithPrefix(total)}</span>
          </div>
        </div>

        <div className="px-4 sm:px-6 pb-6">
          <button
            type="submit"
            disabled={!isValid || isProcessing}
            className="flex h-9 w-full items-center justify-center rounded-lg bg-[#4e5bd6] px-4 text-sm leading-[1.4] font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:bg-[#e6e8ed] disabled:text-[#bbbdc2]"
          >
            {isProcessing ? 'Memproses...' : 'Bayar Sekarang'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
