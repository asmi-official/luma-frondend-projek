import { useQuery } from '@tanstack/react-query'
import { agreedPricesOptions } from '../../api/purchaseOrder'
import LabeledField from '../global/LabeledField'
import { findAgreed, withAgreedPrice } from './agreedPrice'
import { MaterialPicker } from './MaterialPicker'
import { OrderLineCard } from './OrderLineCard'
import type { OrderLine } from './purchaseOrderForm'

type OrderLinesFieldProps = {
  branchId: string
  /** Empty until it is picked */
  supplierId: string
  lines: OrderLine[]
  onChange: (lines: OrderLine[]) => void
  error?: string
}

/** What is ordered: picked from what the branch bought before, or described once as a new material */
export function OrderLinesField({ branchId, supplierId, lines, onChange, error }: OrderLinesFieldProps) {
  const { data: agreedPrices = [] } = useQuery({ ...agreedPricesOptions({ company_id: branchId, supplier_id: supplierId }), enabled: Boolean(branchId && supplierId) })
  const update = (changed: OrderLine) => onChange(lines.map((line) => (line.name === changed.name ? changed : line)))

  return (
    <LabeledField label="Barang" error={error}>
      <MaterialPicker branchId={branchId} picked={lines} placeholder="Cari bahan yang pernah dibeli..." newLabel="Bahan Baru" onAdd={(line) => onChange([...lines, withAgreedPrice(line, agreedPrices)])}>
      {lines.map((line) => (
        <OrderLineCard key={line.name} line={line} agreed={findAgreed(agreedPrices, line)} onChange={update} onRemove={() => onChange(lines.filter(({ name }) => name !== line.name))} />
      ))}
      </MaterialPicker>
    </LabeledField>
  )
}
