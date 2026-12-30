import { useFormContext, useWatch } from 'react-hook-form'
import { DeliveryChoice, DeliveryTextField, ShippingCostField } from './DeliveryFields'
import type { DeliveryForm } from './deliveryForm'

/** Who brings the goods. With a courier service everything is known before the note is printed, so all of it is required */
export function CarrierFields() {
  const { control } = useFormContext<DeliveryForm>()
  const [carrier, service, paidBy] = useWatch({ control, name: ['carrier', 'service', 'shipping_paid_by'] })

  return (
    <>
      <DeliveryChoice name="carrier" label="Dikirim oleh" options={[{ value: 'team', label: 'Tim Sendiri' }, { value: 'courier', label: 'Jasa Angkut' }]} message="Pilih yang mengirim" />
      {carrier === 'team' ? (
        <DeliveryTextField key="sender" name="sender_name" label="Nama Pengirim" placeholder="Boleh kosong" maxLength={100} isOptional />
      ) : (
        <>
          <p className="w-full rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">
            Pesan drivernya dulu di aplikasi jasa angkut. Datanya tercetak di surat jalan dan tidak bisa diubah setelah DO terbit.
          </p>
          <DeliveryChoice
            name="service"
            label="Jasa Angkut"
            options={[{ value: 'Grab', label: 'Grab' }, { value: 'Lalamove', label: 'Lalamove' }, { value: 'other', label: 'Lainnya' }]}
            message="Pilih jasa angkutnya"
          />
          {service === 'other' && <DeliveryTextField name="courier" label="Nama Jasa Angkut" placeholder="Contoh: Deliveree" maxLength={50} />}
          <DeliveryTextField key="driver" name="sender_name" label="Nama Driver" placeholder="Sesuai di aplikasi jasa angkut" maxLength={100} />
          <DeliveryTextField name="driver_phone" label="HP Driver" placeholder="081234567890" maxLength={20} isPhone />
          <DeliveryTextField name="vehicle_no" label="Plat Nomor" placeholder="Contoh: B 1234 XYZ" maxLength={20} />
          <DeliveryChoice
            name="shipping_paid_by"
            label="Ongkir ditanggung"
            options={[{ value: 'company', label: 'Penjual' }, { value: 'customer', label: 'Customer' }]}
            hint={paidBy === 'customer' ? 'Customer membayar langsung ke driver, jadi tidak masuk Pengeluaran.' : undefined}
            message="Pilih siapa yang menanggung ongkir"
          />
          {paidBy === 'company' && <ShippingCostField />}
        </>
      )}
    </>
  )
}
