import { ChevronDown, ChevronLeft, ChevronRight, Star, TrendingDown, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import googleLogo from '../../../assets/google-g.svg'
import googleMapsLogo from '../../../assets/google-maps.svg'
import { DUMMY_LOW_STOCK, DUMMY_NEGATIVE_REVIEWS, DUMMY_SALES_DROP } from '../../../pages/dashboard/dummyDetails'
import type { AttentionKind } from '../../../pages/dashboard/types'
import { formatRupiah } from '../../../utils/currency'
import DialogPanel from '../../global/DialogPanel'
import { Pill } from './dialogParts'

/** Coloured banner at the top of an attention popup */
function AlertBanner({ tone, icon, title, note }: { tone: 'amber' | 'red'; icon: ReactNode; title: ReactNode; note: string }) {
  const styles =
    tone === 'amber'
      ? { box: 'border-[#f5e2b8] bg-[#fff8e8]', icon: 'bg-[#fff1d6] text-[#d97706]', title: 'text-[#a16207]', note: 'text-[#8a6a35]' }
      : { box: 'border-[#f8d7da] bg-[#fef2f2]', icon: 'bg-[#fce7e7] text-[#a72131]', title: 'text-[#9f3038]', note: 'text-[#a65b61]' }
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 ${styles.box}`}>
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}>{icon}</span>
      <div className="flex min-w-0 flex-col">
        <p className={`text-[13px] leading-[19.5px] font-semibold ${styles.title}`}>{title}</p>
        <p className={`pt-0.5 text-xs leading-[18px] ${styles.note}`}>{note}</p>
      </div>
    </div>
  )
}

const TABLE_HEAD = 'bg-[#f7f8fc] text-xs leading-[18px] font-medium text-[#8f99a7]'

function InventoryContent() {
  return (
    <div className="flex flex-col gap-3 px-4 py-5 sm:px-7">
      <AlertBanner
        tone="amber"
        icon={<TriangleAlert size={18} />}
        title={`${DUMMY_LOW_STOCK.length} produk perlu direstok segera`}
        note="Segera lakukan pemesanan ulang untuk menghindari kehabisan stok saat jam ramai."
      />
      <div className="overflow-x-auto rounded-xl border border-[#f0f1f5]">
        <table className="w-full sm:min-w-[500px] text-left">
          <thead className={TABLE_HEAD}>
            <tr>
              <th className="px-2.5 py-3 sm:px-4 font-medium">Produk</th>
              <th className="px-2.5 py-3 hidden sm:table-cell sm:px-4 font-medium">Kategori</th>
              <th className="px-2.5 py-3 sm:px-4 text-right font-medium">Stok Saat Ini</th>
              <th className="px-2.5 py-3 sm:px-4 text-right font-medium">Stok Minimum</th>
              <th className="px-2.5 py-3 sm:px-4 text-center font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {DUMMY_LOW_STOCK.map((item) => (
              <tr key={item.name} className="border-t border-[#f5f6f8]">
                <td className="px-2.5 py-3.5 sm:px-4 text-sm font-semibold text-[#20242d]">{item.name}</td>
                <td className="px-2.5 py-3.5 sm:px-4 hidden sm:table-cell text-[13px] text-[#6a7789]">{item.category}</td>
                <td className="px-2.5 py-3.5 sm:px-4 text-right text-[13px] font-semibold text-[#a72131]">{item.stock}</td>
                <td className="px-2.5 py-3.5 sm:px-4 text-right text-[13px] text-[#6a7789]">{item.minimum}</td>
                <td className="px-2.5 py-3.5 sm:px-4 text-center">
                  <Pill tone={item.status === 'Kritis' ? 'red' : 'amber'}>{item.status}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SalesDropContent() {
  const drop = DUMMY_SALES_DROP
  return (
    <div className="flex flex-col gap-3 px-4 py-5 sm:px-7">
      <AlertBanner
        tone="red"
        icon={<TrendingDown size={18} />}
        title={
          <>
            Penjualan {drop.product} turun <span className="font-bold">–{Math.abs(drop.changePercent)}%</span> · Periode{' '}
            <span className="font-bold">{drop.periodLabel}</span>
          </>
        }
        note={drop.note}
      />
      <div className="overflow-x-auto rounded-xl border border-[#f0f1f5]">
        <table className="w-full sm:min-w-[460px] text-left">
          <thead className={TABLE_HEAD}>
            <tr>
              <th className="px-2.5 py-3 sm:px-4 font-medium">Hari</th>
              <th className="px-2.5 py-3 sm:px-4 text-right font-medium">Terjual (pcs)</th>
              <th className="px-2.5 py-3 sm:px-4 text-right font-medium">Revenue</th>
              <th className="px-2.5 py-3 sm:px-4 text-center font-medium">Tren</th>
            </tr>
          </thead>
          <tbody>
            {drop.days.map((day, i) => (
              <tr key={day.day} className="border-t border-[#f5f6f8]">
                <td className="px-2.5 py-3.5 sm:px-4 text-[13px] font-medium text-[#20242d]">{day.day}</td>
                <td className={`px-2.5 py-3.5 sm:px-4 text-right text-sm font-semibold ${i === 0 ? 'text-[#20242d]' : 'text-[#a72131]'}`}>
                  {day.sold}
                </td>
                <td className="px-2.5 py-3.5 sm:px-4 text-right text-[13px] text-[#6a7789]">Rp{formatRupiah(day.revenue)}</td>
                <td className="px-2.5 py-3.5 sm:px-4 text-center text-xs font-medium">
                  {day.changePercent === null ? (
                    <span className="text-[#8f99a7]">—</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#a72131]">
                      <ChevronDown size={16} />
                      {day.changePercent}%
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** Where the owner replies to Google reviews */
const GOOGLE_REVIEWS_URL = 'https://business.google.com/reviews'

function ReviewsContent() {
  return (
    <div className="flex flex-col gap-2.5 px-7 py-4">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e8eaf0] bg-[#f7f8fc] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <img src={googleLogo} alt="" width={18} height={18} className="shrink-0" />
          <div className="flex min-w-0 flex-col">
            <p className="text-[12.5px] leading-[18.75px] font-semibold text-[#20242d]">Google Business Profile</p>
            <p className="flex items-center text-[11px] leading-[16.5px] text-[#8f99a7]">
              Profil bisnis
              <ChevronRight size={14} />
              Terhubung &amp; sinkron otomatis
            </p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-[#19875a]">
          <span className="size-[7px] rounded-full bg-[#19875a]" />
          Live
        </span>
      </div>

      {DUMMY_NEGATIVE_REVIEWS.map((review) => (
        <article key={review.name} className="flex flex-col gap-2.5 rounded-[14px] border border-[#f0f1f5] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: review.avatarColor }}
              >
                {review.name.charAt(0)}
              </span>
              <div className="flex flex-col">
                <p className="text-[13.5px] leading-[20.25px] font-semibold text-[#20242d]">{review.name}</p>
                <div className="flex items-center gap-[3px] pt-0.5" aria-label={`Rating ${review.rating} dari 5`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={12}
                      className={star <= review.rating ? 'fill-[#fbbc05] text-[#fbbc05]' : 'fill-[#e5e7eb] text-[#e5e7eb]'}
                    />
                  ))}
                  <span className="pl-1 text-[11px] leading-[16.5px] text-[#8f99a7]">{review.date}</span>
                </div>
              </div>
            </div>
            <span className="flex shrink-0 items-center gap-1 text-[11px] text-[#8f99a7]">
              <img src={googleMapsLogo} alt="" width={12} height={12} />
              Google Maps
            </span>
          </div>
          <p className="text-[13px] leading-5 text-[#4a5568]">"{review.text}"</p>
          <div className="flex justify-end">
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 items-center gap-1 rounded-xl border border-[#cecaf8] bg-[#f2f1fd] px-4 text-xs font-medium text-[#4e5bd6] hover:bg-[#e8e6fc]"
            >
              <ChevronLeft size={18} />
              Balas di Google
            </a>
          </div>
        </article>
      ))}
    </div>
  )
}

const ATTENTION_DIALOGS: Record<AttentionKind, { title: string; subtitle: string; content: () => ReactNode }> = {
  inventory: { title: 'Inventory', subtitle: 'Pantau ketersediaan dan kondisi stok produk Anda', content: InventoryContent },
  sales: { title: 'Penjualan', subtitle: 'Pantau performa dan tren penjualan bisnis Anda', content: SalesDropContent },
  reviews: {
    title: 'Ulasan Negatif',
    subtitle: `${DUMMY_NEGATIVE_REVIEWS.length} ulasan bintang rendah yang belum direspons`,
    content: ReviewsContent,
  },
}

/** Popup behind each "Perlu Perhatian" item */
export function AttentionModal({ kind, onClose }: { kind: AttentionKind | null; onClose: () => void }) {
  if (!kind) return null
  const dialog = ATTENTION_DIALOGS[kind]
  return (
    <DialogPanel open onClose={onClose} width={580} title={dialog.title} subtitle={dialog.subtitle}>
      {dialog.content()}
    </DialogPanel>
  )
}
