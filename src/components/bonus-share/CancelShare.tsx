import { Undo2 } from 'lucide-react'
import { cancelShare, type BonusShare } from '../../api/bonusShare'
import { getApiErrorMessage } from '../../lib/apiError'
import CustomConfirmModal from '../global/CustomConfirmModal'
import { FormErrorMessage } from '../global/FormDrawer'
import { describeParts } from './shareText'
import { useShareAction } from './useShareAction'

/** Shared with the wrong customer */
export function CancelShare({ orderId, share, onClose }: { orderId: string; share: BonusShare; onClose: () => void }) {
  const cancel = useShareAction(cancelShare, onClose)
  const { customer_name, sales_order, amount } = share
  return (
    <CustomConfirmModal
      open
      icon={<Undo2 size={22} />}
      title="Tarik lagi bonusnya?"
      description={
        <div className="flex flex-col gap-3 text-[13px] leading-[1.5]">
          <p>
            Yang ditarik: {describeParts([share])} dari {customer_name}. Jatahnya kembali ke Belum dibagikan.
            {sales_order && amount !== null && ` Total ${sales_order.so_no} naik lagi, jadi kirim ulang invoice-nya.`}
          </p>
          <FormErrorMessage message={cancel.isError ? getApiErrorMessage(cancel.error, 'Gagal ditarik. Silakan coba lagi.') : null} />
        </div>
      }
      confirmText="Ya, Tarik"
      isLoading={cancel.isPending}
      onConfirm={() => cancel.mutate({ id: orderId, shareId: share.id })}
      onCancel={onClose}
    />
  )
}
