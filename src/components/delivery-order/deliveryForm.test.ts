import { expect, it } from 'vitest'
import { toDeliveryPayload, type DeliveryForm } from './deliveryForm'

const form: DeliveryForm = {
  address: 'Jl. Melati 10', recipient_name: 'Rina', carrier: 'courier', sender_name: 'Joko', service: 'other', courier: 'Deliveree',
  driver_phone: '081299998888', vehicle_no: 'B 1234 XYZ', shipping_paid_by: 'company', shipping_cost: 45_000,
}

it('names another courier service and the cost the supplier pays', () => {
  expect(toDeliveryPayload(form)).toMatchObject({ courier: 'Deliveree', shipping_paid_by: 'company', shipping_cost: 45_000 })
})

it('leaves out a cost that the customer pays', () => {
  expect(toDeliveryPayload({ ...form, service: 'Grab', shipping_paid_by: 'customer' })).toMatchObject({ courier: 'Grab', shipping_cost: undefined })
})

it('sends nothing about a courier when the own team delivers', () => {
  expect(toDeliveryPayload({ ...form, carrier: 'team' })).toEqual({ address: 'Jl. Melati 10', recipient_name: 'Rina', sender_name: 'Joko' })
})
