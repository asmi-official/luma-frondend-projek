import { useQuery } from '@tanstack/react-query'
import { usedMaterialsOptions } from '../../api/transaction'
import { formatQuantity } from '../../utils/quantity'
import InfoNote from '../global/InfoNote'
import MaterialList from '../global/MaterialList'

/** What the sale took from Inventory and what is left there now. Nothing once the materials came back */
export function UsedMaterials({ transactionId }: { transactionId: string }) {
  const { data: materials = [] } = useQuery(usedMaterialsOptions(transactionId))
  if (materials.length === 0) return null
  return (
    <>
      <MaterialList title="Bahan yang terpakai" materials={materials} />
      <InfoNote title="Sisa di Inventory sekarang">
        {materials.map(({ name, unit, remaining }) => (
          <p key={name} className="flex justify-between gap-3">
            <span className="min-w-0 break-words">{name}</span>
            <b className="shrink-0 font-semibold">
              {formatQuantity(remaining)} {unit}
            </b>
          </p>
        ))}
      </InfoNote>
    </>
  )
}
