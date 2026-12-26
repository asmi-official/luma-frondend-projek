import type { GatewayEnvironment, PaymentGateway } from '../../../api/paymentGateway'
import StatusPill from '../../global/StatusPill'
import { MIDTRANS_MODES } from './midtransModes'

type MidtransModeCardProps = {
  environment: GatewayEnvironment
  /** Undefined until its keys are saved */
  gateway: PaymentGateway | undefined
  onEdit: () => void
  onUse: () => void
}

const BUTTON_CLASS = 'h-9 flex-1 rounded-lg border border-[#4e5bd6] px-3 text-[13px] font-semibold'

/** One Midtrans mode: whether it is connected and used, and the buttons to change that */
export default function MidtransModeCard({ environment, gateway, onEdit, onUse }: MidtransModeCardProps) {
  const { label, description } = MIDTRANS_MODES[environment]
  const isActive = gateway?.is_active ?? false

  return (
    <div className={`flex min-w-0 flex-col gap-3 rounded-xl border p-4 ${isActive ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea]'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col leading-[1.4]">
          <h3 className="text-sm font-semibold text-[#20242d]">{label}</h3>
          <p className="text-xs text-[#8f99a7]">{description}</p>
        </div>
        <StatusPill tone={isActive ? 'green' : 'gray'}>{isActive ? 'Dipakai' : gateway ? 'Tersimpan' : 'Belum terhubung'}</StatusPill>
      </div>

      <p className="text-xs leading-[1.4] break-all text-[#6a7789]">Merchant ID: {gateway?.merchant_id ?? '-'}</p>

      <div className="mt-auto flex gap-2">
        <button type="button" onClick={onEdit} className={`${BUTTON_CLASS} bg-white text-[#4e5bd6] hover:bg-[#f7f8fc]`}>
          {gateway ? 'Perbarui' : 'Hubungkan'}
        </button>
        {gateway && !isActive && (
          <button type="button" onClick={onUse} className={`${BUTTON_CLASS} bg-[#4e5bd6] text-[#fdfeff] hover:bg-[#3f4bc0]`}>
            Pakai Mode Ini
          </button>
        )}
      </div>
    </div>
  )
}
