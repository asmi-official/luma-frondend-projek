import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import { Ban, CircleCheck, ClockCheck, Eye, FileClock, X, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { usePurchaseDetail, type Purchase, type PurchaseStatus } from '../../api/purchase'
import {
  attachmentFromUrl,
  formatQuantity,
  formatRupiahAmount,
  getPurchaseTotal,
  isPdfAttachment,
  type ExpenseAttachment,
} from '../../pages/pengeluaran/types'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import ExpenseStatusBadge from './ExpenseStatusBadge'
import { PurchaseOrderLink } from './PurchaseOrderLink'
import { AttachmentThumbnail } from '../global/AttachmentUpload'

const STATUS_NOTICE: Record<
  PurchaseStatus,
  { icon: LucideIcon; bg: string; border: string; text: string; title: string; footer: string }
> = {
  Draft: {
    icon: FileClock,
    bg: '#fff5e5',
    border: '#fae1b8',
    text: '#a65e00',
    title: 'Draft',
    footer: 'Draft masih bisa diedit sampai ditandai selesai.',
  },
  Selesai: {
    icon: CircleCheck,
    bg: '#e7f4ec',
    border: '#c8e9d4',
    text: '#149042',
    title: 'Selesai',
    footer: 'Pengeluaran sudah selesai dan dihitung dalam total belanja.',
  },
  Void: {
    icon: Ban,
    bg: '#fdedef',
    border: '#f2c7ce',
    text: '#c83e50',
    title: 'Void',
    footer: 'Pengeluaran ini dibatalkan dan tidak dihitung dalam total belanja.',
  },
}

function formatDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "19 Okt 2026, 16.05" */
function formatDateTime(isoDateTime: string) {
  const date = new Date(isoDateTime)
  const day = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${day}, ${time}`
}

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start gap-1 leading-[1.4]">
      <p className="text-xs text-[#6a7789]">{label}</p>
      <p className="max-w-full truncate text-sm font-medium text-[#20242d]" title={typeof value === 'string' ? value : undefined}>
        {value}
      </p>
    </div>
  )
}

type ExpenseDetailDrawerProps = {
  purchaseId: string | null
  onClose: () => void
  /** Only offered for a Draft */
  onEdit: (purchase: Purchase) => void
}

export default function ExpenseDetailDrawer({ purchaseId, onClose, onEdit }: ExpenseDetailDrawerProps) {
  const [previewAttachment, setPreviewAttachment] = useState<ExpenseAttachment | null>(null)
  const { data, isLoading, isError } = usePurchaseDetail(purchaseId)
  const purchase = data?.data ?? null
  const notice = purchase ? STATUS_NOTICE[purchase.status] ?? STATUS_NOTICE.Draft : null
  const NoticeIcon = notice?.icon
  const invoice = attachmentFromUrl(purchase?.attachment_url ?? null)
  const items = purchase?.items ?? []

  return (
    <Drawer
      anchor="right"
      open={purchaseId !== null}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: {
          sx: {
            width: '720px',
            maxWidth: '100vw',
            boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)',
          },
        },
      }}
    >
      <div className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <p className="min-w-0 flex-1 text-base leading-[1.4] font-semibold text-[#20242d]">Detail Pengeluaran</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pengeluaran"
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        {isLoading && <p className="w-full py-16 text-center text-sm text-[#8f99a7]">Memuat detail pengeluaran...</p>}
        {isError && (
          <p className="w-full py-16 text-center text-sm text-[#d1293d]">
            Detail pengeluaran gagal dimuat. Silakan coba lagi.
          </p>
        )}

        {purchase && notice && NoticeIcon && (
          <>
            <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">
              <div className="flex w-full items-start gap-3">
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1 leading-[1.4]">
                  <p className="text-base font-semibold text-[#20242d]">{purchase.purchase_number}</p>
                  <p className="text-xs text-[#6a7789]">
                    Dicatat {formatDateTime(purchase.created_at)} oleh {purchase.created_by}
                  </p>
                </div>
                <ExpenseStatusBadge status={purchase.status} />
              </div>

              <div
                className="flex w-full items-center gap-3 rounded-xl border px-4 py-2"
                style={{ backgroundColor: notice.bg, borderColor: notice.border }}
              >
                <span className="flex shrink-0 items-center justify-center rounded-full bg-white p-2">
                  <NoticeIcon size={16} strokeWidth={1} absoluteStrokeWidth style={{ color: notice.text }} />
                </span>
                <p className="min-w-0 flex-1 text-sm leading-[1.4] font-semibold" style={{ color: notice.text }}>
                  {notice.title}
                </p>
              </div>

              <div className="flex w-full flex-col items-start gap-4 rounded-xl border border-[#ebedf1] bg-white p-4">
                <div className="flex w-full items-start gap-4">
                  <InfoItem label="Tanggal Belanja" value={formatDate(purchase.purchase_date)} />
                  <InfoItem label="Cabang" value={purchase.company?.company_name ?? '-'} />
                </div>
                <div className="flex w-full items-start gap-4">
                  <InfoItem label="Supplier" value={purchase.supplier_name || '-'} />
                  <InfoItem label="Dicatat oleh" value={purchase.created_by} />
                </div>
                {purchase.purchase_order && <InfoItem label="Pembelian Bahan dari" value={<PurchaseOrderLink order={purchase.purchase_order} />} />}
              </div>

              <p className="w-full text-sm leading-[1.4] font-semibold text-[#20242d]">Barang yang Dibeli</p>

              <div className="flex w-full flex-col items-start overflow-hidden rounded-xl border border-[#ebedf1] bg-white leading-[1.4]">
                <div className="hidden sm:flex w-full items-start gap-2 bg-[#fafafb] px-4 py-2.5 text-xs font-medium text-[#797c81]">
                  <p className="min-w-0 flex-1">Barang</p>
                  <p className="w-20 shrink-0">Jumlah</p>
                  <p className="w-[120px] shrink-0">Harga Satuan</p>
                  <p className="w-[120px] shrink-0 text-right">Subtotal</p>
                </div>

                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex w-full flex-wrap items-center gap-2 px-4 py-3.5 text-sm sm:flex-nowrap ${index % 2 === 1 ? 'bg-[#fafafb]' : 'bg-white'}`}
                  >
                    <p className="w-full min-w-0 font-medium text-[#20242d] sm:w-auto sm:flex-1">{item.item_name}</p>
                    <p className="w-20 shrink-0 text-[#6a7789]">
                      {formatQuantity(item.quantity)} {item.unit}
                    </p>
                    <p className="min-w-0 flex-1 text-[#6a7789] sm:w-[120px] sm:flex-none">{formatRupiahAmount(Number(item.unit_price))}</p>
                    <p className="shrink-0 text-right font-medium text-[#20242d] sm:w-[120px]">
                      {formatRupiahAmount(Number(item.subtotal))}
                    </p>
                  </div>
                ))}

                <div className="flex w-full items-center gap-2 bg-[#edeffb] px-4 py-3.5">
                  <p className="min-w-0 flex-1 text-sm font-medium text-[#6a7789]">
                    Total Pengeluaran ({items.length} barang)
                  </p>
                  <p className="shrink-0 text-base font-semibold whitespace-nowrap text-[#4e5bd6]">
                    {formatRupiahAmount(getPurchaseTotal(purchase))}
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-col items-start gap-1 rounded-xl border border-[#ebedf1] bg-white p-4 leading-[1.4]">
                <p className="text-xs text-[#6a7789]">Catatan</p>
                <p className={`w-full text-sm break-words ${purchase.note ? 'text-[#20242d]' : 'text-[#8f99a7]'}`}>
                  {purchase.note || 'Tidak ada catatan'}
                </p>
              </div>

              <div className="flex w-full flex-col items-start gap-2 rounded-xl border border-[#ebedf1] bg-white p-4 leading-[1.4]">
                <p className="text-xs text-[#6a7789]">Invoice</p>
                {invoice ? (
                  <div className="flex w-full items-center gap-3">
                    <AttachmentThumbnail attachment={invoice} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="truncate text-sm font-medium text-[#20242d]" title={invoice.name}>
                        {invoice.name}
                      </p>
                      <p className="text-xs text-[#8f99a7]">{isPdfAttachment(invoice) ? 'PDF' : 'Foto'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewAttachment(invoice)}
                      className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#4e5bd6] px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
                    >
                      <Eye size={16} />
                      Lihat Invoice
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-[#8f99a7]">Belum ada invoice yang diunggah</p>
                )}
              </div>

              <div className="flex w-full flex-wrap items-center gap-1 text-xs leading-[1.4] text-[#8f99a7]">
                <span className="flex items-center gap-2">
                  <ClockCheck size={16} strokeWidth={1} absoluteStrokeWidth className="shrink-0" />
                  Dibuat {formatDateTime(purchase.created_at)}
                </span>
                <span className="size-[5px] shrink-0 rounded-full bg-[#e9e9ea]" />
                <span>Diperbarui {formatDateTime(purchase.updated_at)}</span>
              </div>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <p className="min-w-0 text-xs leading-[1.4] text-[#6a7789]">{notice.footer}</p>

              <div className="flex shrink-0 items-start justify-end gap-3 [&>*]:flex-1 sm:[&>*]:flex-none">
                <Button
                  type="button"
                  variant="outlined"
                  onClick={onClose}
                  sx={{
                    height: '36px',
                    px: '16px',
                    textTransform: 'none',
                    borderRadius: '8px',
                    borderColor: '#4e5bd6',
                    color: '#4e5bd6',
                    bgcolor: '#fdfeff',
                    fontWeight: 600,
                    '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
                  }}
                >
                  Tutup
                </Button>
                {purchase.status === 'Draft' && (
                  <Button
                    type="button"
                    variant="contained"
                    onClick={() => onEdit(purchase)}
                    sx={{
                      height: '36px',
                      px: '16px',
                      bgcolor: '#4e5bd6',
                      color: '#fdfeff',
                      textTransform: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      boxShadow: 'none',
                      '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
                    }}
                  >
                    Ubah
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <AttachmentPreviewModal
        attachment={previewAttachment}
        title="Invoice"
        onClose={() => setPreviewAttachment(null)}
      />
    </Drawer>
  )
}
