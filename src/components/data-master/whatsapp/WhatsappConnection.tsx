import { MessageCircle, Unlink } from 'lucide-react'
import { useState } from 'react'
import { useLinkWhatsapp, useUnlinkWhatsapp, useWhatsapp, type WhatsappStatus } from '../../../api/whatsapp'
import { getApiErrorMessage } from '../../../lib/apiError'
import CustomConfirmModal from '../../global/CustomConfirmModal'
import StatusPill, { type StatusPillTone } from '../../global/StatusPill'
import WhatsappCodeDialog from './WhatsappCodeDialog'

const getState = ({ is_linked, is_online }: WhatsappStatus): { tone: StatusPillTone; label: string } => {
  if (!is_linked) return { tone: 'gray', label: 'Belum terhubung' }
  return is_online ? { tone: 'green', label: 'Terhubung' } : { tone: 'amber', label: 'Menyambung ulang' }
}

/** The owner's WhatsApp number, which sends the invoice as soon as a QR menu order is paid */
export default function WhatsappConnection() {
  const [isLinking, setIsLinking] = useState(false)
  const [isUnlinking, setIsUnlinking] = useState(false)
  const { data: status, error, refetch } = useWhatsapp({ isLinking })
  const link = useLinkWhatsapp()
  const unlink = useUnlinkWhatsapp()

  const openLink = () => {
    setIsLinking(true)
    link.mutate()
  }
  const closeUnlink = () => {
    setIsUnlinking(false)
    unlink.reset()
  }
  const state = status && getState(status)

  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-[#ebedf1] bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5 leading-[1.4]">
          <h2 className="text-sm font-semibold text-[#20242d]">Invoice WhatsApp Otomatis</h2>
          <p className="text-xs text-[#8f99a7]">Pesanan dari menu QR yang sudah dibayar langsung dikirimi invoice dari WhatsApp usaha Anda.</p>
        </div>
        {state && <StatusPill tone={state.tone}>{state.label}</StatusPill>}
      </div>

      {error && !status && (
        <p role="alert" className="rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-[13px] leading-[1.4] text-[#a72131]">
          {getApiErrorMessage(error, 'Status WhatsApp gagal dimuat.')}{' '}
          <button type="button" onClick={() => void refetch()} className="font-semibold underline">
            Coba lagi
          </button>
        </p>
      )}

      {status && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e9e9ea] p-3">
          <div className="flex min-w-0 flex-col leading-[1.4]">
            <p className="text-xs text-[#8f99a7]">{status.is_linked ? 'Dikirim dari' : 'Nomor HP Anda'}</p>
            <p className="text-sm font-semibold break-all text-[#20242d]">{status.sender ?? status.phone ?? '-'}</p>
          </div>
          {status.is_linked ? (
            <button
              type="button"
              onClick={() => setIsUnlinking(true)}
              className="h-9 shrink-0 rounded-lg border border-[#d1293d] px-3 text-[13px] font-semibold text-[#d1293d] hover:bg-[#fef2f2]"
            >
              Putuskan
            </button>
          ) : (
            <button
              type="button"
              onClick={openLink}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#149042] px-3 text-[13px] font-semibold text-white hover:bg-[#107536]"
            >
              <MessageCircle size={16} />
              Hubungkan
            </button>
          )}
        </div>
      )}

      <WhatsappCodeDialog
        open={isLinking}
        onClose={() => setIsLinking(false)}
        isLinked={status?.is_linked ?? false}
        code={link.data?.code}
        phone={link.data?.phone ?? status?.phone ?? '-'}
        error={link.isError ? getApiErrorMessage(link.error, 'Kode gagal dibuat. Coba lagi.') : null}
        isLoading={link.isPending}
        onNewCode={() => link.mutate()}
      />

      {isUnlinking && (
        <CustomConfirmModal
          open
          title="Putuskan WhatsApp usaha?"
          description={
            <>
              Invoice tidak lagi terkirim otomatis. Anda masih bisa mengirimnya dari Riwayat Transaksi.
              {unlink.isError && (
                <span role="alert" className="mt-2 block text-[#a72131]">
                  {getApiErrorMessage(unlink.error)}
                </span>
              )}
            </>
          }
          icon={<Unlink size={20} />}
          iconBgClassName="bg-[#fce9ea] text-[#d1293d]"
          cancelButtonClassName="border-[#d1293d] text-[#d1293d] hover:bg-[#fef2f2]"
          confirmButtonClassName="bg-[#d1293d] hover:bg-[#b5222f] text-[#fdfeff]"
          confirmText="Ya, Putuskan"
          isLoading={unlink.isPending}
          onConfirm={() => unlink.mutate(undefined, { onSuccess: closeUnlink })}
          onCancel={closeUnlink}
        />
      )}
    </section>
  )
}
