import FieldLabel from './FieldLabel'
import RadioCards from './RadioCards'

const OPTIONS = [
  { value: 'no' as const, title: 'Belum dibuat', description: 'Bahannya kembali ke Inventory.' },
  { value: 'yes' as const, title: 'Sudah dibuat', description: 'Bahannya sudah terpakai, jadi tidak kembali.' },
]

type MadeQuestionProps = {
  /** The products made to order that are called off */
  names: string[]
  /** Null while it is not answered */
  value: boolean | null
  onChange: (isMade: boolean) => void
}

/** Only the team knows whether an order was already made, which decides if its materials come back */
export default function MadeQuestion({ names, value, onChange }: MadeQuestionProps) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel required>{names.join(', ')} sudah dibuat?</FieldLabel>
      <RadioCards options={OPTIONS} value={value === null ? null : value ? 'yes' : 'no'} onChange={(answer) => onChange(answer === 'yes')} />
    </div>
  )
}
