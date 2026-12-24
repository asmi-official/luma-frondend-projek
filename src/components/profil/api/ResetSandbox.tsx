import { useState } from 'react'
import { useResetApiSandbox } from '../../../api/apiKeys'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../../lib/apiError'
import CustomConfirmModal from '../../global/CustomConfirmModal'

/** All test keys of this Owner share one copy of the business, so there is one button for all of them */
export default function ResetSandbox() {
  const [isOpen, setIsOpen] = useState(false)
  const reset = useResetApiSandbox()

  const open = () => {
    reset.reset()
    setIsOpen(true)
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-[#f7f8fc] p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs leading-[1.5] text-[#6a7789]" role="status">
        {reset.isSuccess
          ? 'Salinannya sudah memakai data usahamu yang terbaru.'
          : 'Semua key uji coba memakai satu salinan usahamu. Data yang asli tidak ikut berubah.'}
      </p>
      <button
        type="button"
        onClick={open}
        className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#dfe2ea] bg-white px-3 text-xs font-semibold text-[#20242d] hover:bg-[#f1f2f6]"
      >
        <DynamicLucideIcon name="rotate-ccw" size={14} />
        Salin Ulang Data
      </button>

      <CustomConfirmModal
        open={isOpen}
        title="Salin Ulang Data?"
        description={
          <>
            Cabang, produk, promo, dan stok terbaru disalin lagi, dan semua yang diubah lewat key uji coba hilang. Key tetap berlaku, tetapi ID
            datanya berubah.
            {reset.isError && (
              <span className="mt-2 block text-[#c83e50]">{getApiErrorMessage(reset.error, 'Data gagal disalin ulang. Silakan coba lagi.')}</span>
            )}
          </>
        }
        icon={<DynamicLucideIcon name="rotate-ccw" size={22} />}
        confirmText="Ya, Salin Ulang"
        isLoading={reset.isPending}
        onConfirm={() => reset.mutate(undefined, { onSuccess: () => setIsOpen(false) })}
        onCancel={() => setIsOpen(false)}
      />
    </div>
  )
}
