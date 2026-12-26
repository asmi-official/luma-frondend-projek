import { ArrowRightLeft } from 'lucide-react'
import { useState } from 'react'
import {
  useActivatePaymentGateway,
  usePaymentGateways,
  useSavePaymentGateway,
  type GatewayEnvironment,
} from '../../../api/paymentGateway'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../../lib/apiError'
import CustomConfirmModal from '../../global/CustomConfirmModal'
import ConnectMidtransDrawer, { type MidtransFormValues } from './ConnectMidtransDrawer'
import MidtransModeCard from './MidtransModeCard'
import { MIDTRANS_ENVIRONMENTS, MIDTRANS_MODES } from './midtransModes'

/** The owner's Midtrans keys, one set for Sandbox and one for Production, and which of the two is used */
export default function MidtransConnection() {
  const { data: gateways, isError, refetch } = usePaymentGateways()
  const save = useSavePaymentGateway()
  const activate = useActivatePaymentGateway()
  const [editing, setEditing] = useState<GatewayEnvironment>('sandbox')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [switchingTo, setSwitchingTo] = useState<GatewayEnvironment | null>(null)

  if (isError) {
    return (
      <p role="alert" className="w-full rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-[13px] leading-[1.4] text-[#a72131]">
        Status Midtrans gagal dimuat.{' '}
        <button type="button" onClick={() => void refetch()} className="font-semibold underline">
          Coba lagi
        </button>
      </p>
    )
  }
  if (!gateways) return null

  const find = (environment: GatewayEnvironment) => gateways.find((gateway) => gateway.environment === environment)
  const active = gateways.find((gateway) => gateway.is_active && gateway.is_connected)
  const edited = find(editing)

  const openForm = (environment: GatewayEnvironment) => {
    setEditing(environment)
    setIsFormOpen(true)
  }
  const closeForm = () => {
    setIsFormOpen(false)
    save.reset()
  }
  const closeSwitch = () => {
    setSwitchingTo(null)
    activate.reset()
  }
  const submit = ({ merchantId, clientKey, serverKey }: MidtransFormValues) => {
    save.mutate(
      { environment: editing, merchant_id: merchantId, client_key: clientKey, server_key: serverKey, isConnected: Boolean(edited) },
      { onSuccess: closeForm },
    )
  }

  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-[#ebedf1] bg-white p-4">
      <div className="flex flex-col gap-0.5 leading-[1.4]">
        <h2 className="text-sm font-semibold text-[#20242d]">Koneksi Midtrans</h2>
        <p className="text-xs text-[#8f99a7]">Tes dulu di Sandbox, lalu pindah ke Production saat siap menerima pembayaran asli.</p>
      </div>

      {active?.environment !== 'production' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#fed07a] bg-[#fff6e6] px-3.5 py-3 text-xs leading-[1.4] text-[#7a4f00]">
          <DynamicLucideIcon name="triangle-alert" size={16} className="mt-px shrink-0 text-[#fe9a00]" />
          {active ? (
            <p>
              <span className="font-semibold">Mode tes sedang dipakai.</span> QRIS belum menerima uang asli dari pelanggan.
            </p>
          ) : (
            <p>
              <span className="font-semibold">Midtrans belum terhubung.</span> Hubungkan salah satu mode agar metode selain Tunai bisa diaktifkan.
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {MIDTRANS_ENVIRONMENTS.map((environment) => (
          <MidtransModeCard
            key={environment}
            environment={environment}
            gateway={find(environment)}
            onEdit={() => openForm(environment)}
            onUse={() => setSwitchingTo(environment)}
          />
        ))}
      </div>

      <ConnectMidtransDrawer
        open={isFormOpen}
        environment={editing}
        onClose={closeForm}
        onSubmit={submit}
        isSubmitting={save.isPending}
        serverError={save.isError ? getApiErrorMessage(save.error, 'Gagal menyimpan koneksi Midtrans. Coba lagi.') : null}
        existingData={edited}
      />

      {switchingTo && (
        <CustomConfirmModal
          open
          title={`Pakai Midtrans ${MIDTRANS_MODES[switchingTo].label}?`}
          description={
            <>
              {MIDTRANS_MODES[switchingTo].confirm}
              {activate.isError && (
                <span role="alert" className="mt-2 block text-[#a72131]">
                  {getApiErrorMessage(activate.error)}
                </span>
              )}
            </>
          }
          icon={<ArrowRightLeft size={20} />}
          iconBgClassName="bg-[#edeffb] text-[#4e5bd6]"
          cancelButtonClassName="border-[#4e5bd6] text-[#4e5bd6] hover:bg-[#f7f8fc]"
          confirmButtonClassName="bg-[#4e5bd6] hover:bg-[#3f4bc0] text-[#fdfeff]"
          confirmText="Ya, Pakai"
          isLoading={activate.isPending}
          onConfirm={() => activate.mutate(switchingTo, { onSuccess: closeSwitch })}
          onCancel={closeSwitch}
        />
      )}
    </section>
  )
}
