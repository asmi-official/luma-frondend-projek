import type { CreateDeliveryOrderPayload, ShippingPayer } from '../../api/deliveryOrder'

export type DeliveryForm = {
  address: string
  recipient_name: string
  carrier: 'team' | 'courier'
  /** The driver, or the one of the team who takes it along */
  sender_name: string
  service: 'Grab' | 'Lalamove' | 'other' | null
  /** The name of another service */
  courier: string
  driver_phone: string
  vehicle_no: string
  shipping_paid_by: ShippingPayer | null
  shipping_cost: number | null
}

export const newDeliveryForm = (address: string, recipient_name: string): DeliveryForm => ({
  address,
  recipient_name,
  carrier: 'team',
  sender_name: '',
  service: null,
  courier: '',
  driver_phone: '',
  vehicle_no: '',
  shipping_paid_by: null,
  shipping_cost: null,
})

/** What was typed for a courier service stays out of a delivery by the own team */
export function toDeliveryPayload(form: DeliveryForm): Omit<CreateDeliveryOrderPayload, 'orderId' | 'items'> {
  const { address, recipient_name, sender_name, service, driver_phone, vehicle_no, shipping_paid_by, shipping_cost } = form
  const base = { address, recipient_name, sender_name }
  if (form.carrier === 'team') return base
  return {
    ...base,
    courier: service === 'other' ? form.courier : (service ?? undefined),
    driver_phone,
    vehicle_no,
    shipping_paid_by: shipping_paid_by ?? undefined,
    shipping_cost: shipping_paid_by === 'company' ? (shipping_cost ?? undefined) : undefined,
  }
}
