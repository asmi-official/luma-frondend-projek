import { formatRupiahWithPrefix } from '../../utils/currency'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import WarningNote from '../global/WarningNote'

type CheckTransferProps = { amount: number | null; onChange: (amount: number | null) => void; remaining: number }

/** Luma cannot see the bank account, so what came in is typed */
export function CheckTransfer({ amount, onChange, remaining }: CheckTransferProps) {
  const short = remaining - (amount ?? 0)
  return (
    <>
      <LabeledField label="Uang yang masuk di rekening" hint="Cek mutasi rekening dulu, jangan hanya melihat fotonya." error={short < 0 ? `Paling banyak ${formatRupiahWithPrefix(remaining)}. Kelebihannya kembalikan ke supplier.` : undefined}>
        <RupiahInput label="Uang yang masuk di rekening" value={amount} onChange={onChange} hasError={short < 0} />
      </LabeledField>
      {short > 0 && amount ? <WarningNote title={`Masih kurang ${formatRupiahWithPrefix(short)}`}>Debit note belum Lunas. Supplier diminta mengganti sisanya lewat link yang sama, boleh dengan cara lain.</WarningNote> : null}
      <InfoNote title="Mengurangi Pengeluaran">Uang yang kamu setujui tercatat sebagai pengurang di menu Pengeluaran.</InfoNote>
    </>
  )
}
