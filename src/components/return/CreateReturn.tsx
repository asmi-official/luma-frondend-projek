import { useState } from 'react'
import type { ReturnableDelivery, ReturnOrder } from '../../api/returnOrder'
import { DeliveryPicker } from './DeliveryPicker'
import { ReturnForm } from './ReturnForm'

type CreateReturnProps = { companyId?: string; onClose: () => void; onCreated: (order: ReturnOrder) => void }

/** First the delivery, then what was wrong with it */
export function CreateReturn({ companyId, onClose, onCreated }: CreateReturnProps) {
  const [delivery, setDelivery] = useState<ReturnableDelivery | null>(null)
  if (!delivery) return <DeliveryPicker companyId={companyId} onPick={setDelivery} onClose={onClose} />
  return <ReturnForm delivery={delivery} onClose={onClose} onCreated={onCreated} />
}
