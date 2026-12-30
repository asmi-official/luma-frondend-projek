import { useQuery } from '@tanstack/react-query'
import { Handshake } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { tradePromoDetailOptions, tradePromosOptions, type TradePromoStage } from '../../../api/tradePromo'
import BranchPage from '../../../components/global/BranchPage'
import DashboardLayout from '../../../components/global/DashboardLayout'
import DetailMissingNotice from '../../../components/global/DetailMissingNotice'
import EmptyState from '../../../components/global/EmptyState'
import InfoNote from '../../../components/global/InfoNote'
import ListToolbar, { ToolbarSearch } from '../../../components/global/ListToolbar'
import PageHeader from '../../../components/global/PageHeader'
import Pagination from '../../../components/global/Pagination'
import SegmentedChoice from '../../../components/global/SegmentedChoice'
import { PromoDetail } from '../../../components/trade-promo/PromoDetail'
import { PromoForm } from '../../../components/trade-promo/PromoForm'
import { PromoList } from '../../../components/trade-promo/PromoList'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { usePagedQuery } from '../../../hooks/usePagedQuery'
import { usePageSize } from '../../../hooks/usePageSize'
import { DETAIL_PARAM } from '../../../lib/notificationLink'

const STAGES: { value: TradePromoStage; label: string }[] = [
  { value: 'running', label: 'Berlaku' },
  { value: 'waiting', label: 'Belum Resmi' },
  { value: 'history', label: 'History' },
]

const EMPTY_TEXT: Record<TradePromoStage, { title: string; description: string }> = {
  running: { title: 'Belum ada promo yang berlaku', description: 'Tekan Buat Promo. Kalau supplier yang menanggung, promonya berlaku setelah supplier setuju.' },
  waiting: { title: 'Tidak ada yang menunggu', description: 'Draf dan promo yang belum disetujui supplier atau Owner muncul di sini.' },
  history: { title: 'Belum ada history', description: 'Promo yang selesai, dihentikan, atau dibatalkan tersimpan di sini.' },
}

const TITLE = 'Promo & Kesepakatan'
const BODY = 'flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6'

/** Promos for Sales Orders. The open one is in the address, so a notification can lead to it and the back button closes it */
export default function TradePromos() {
  const [params, setParams] = useSearchParams()
  const openId = params.get(DETAIL_PARAM)
  // A promo that is opened can belong to any branch, so that needs no choice of a branch first
  if (openId) {
    return (
      <DashboardLayout pageTitle={TITLE}>
        <div className={BODY}><OpenPromo id={openId} onBack={() => setParams({})} /></div>
      </DashboardLayout>
    )
  }
  return (
    <BranchPage pageTitle={TITLE}>
      {(branch) => <div className={BODY}><Promos branchId={branch.id} onOpen={(id) => setParams({ [DETAIL_PARAM]: id })} /></div>}
    </BranchPage>
  )
}

function OpenPromo({ id, onBack }: { id: string; onBack: () => void }) {
  const { data: promo, isError } = useQuery(tradePromoDetailOptions(id))
  if (promo) return <PromoDetail promo={promo} onBack={onBack} />
  if (isError) return <DetailMissingNotice onClose={onBack} />
  return <p className="py-14 text-center text-sm text-[#6a7789]">Memuat promo...</p>
}

function Promos({ branchId, onOpen }: { branchId: string; onOpen: (id: string) => void }) {
  const pageSize = usePageSize()
  const [page, setPage] = useState(1)
  const [stage, setStage] = useState<TradePromoStage>('running')
  const [search, setSearch] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError, more } = usePagedQuery((page) => tradePromosOptions({ stage, search: keyword || undefined, company_id: branchId, page, limit: pageSize }), page)
  const promos = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = promos.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  let message: ReactNode = null
  if (isLoading) message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat promo...</p>
  else if (isError) message = <p className="py-14 text-center text-sm text-[#d1293d]">Promo gagal dimuat. Silakan coba lagi.</p>
  else if (promos.length === 0) message = keyword ? <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada promo yang cocok</p> : <EmptyState icon={<Handshake size={24} />} {...EMPTY_TEXT[stage]} />

  return (
    <>
      <PageHeader title={TITLE} description="Promo dan bonus untuk Sales Order, dasar untuk debit note." actionLabel="Buat Promo" onAction={() => setIsCreating(true)} />
      <div className="w-full sm:max-w-sm">
        <SegmentedChoice
          label="Tahap promo"
          options={STAGES}
          value={stage}
          onChange={(next) => {
            setStage(next)
            setPage(1)
          }}
        />
      </div>
      <ListToolbar
        search={
          <ToolbarSearch
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder="Cari nama, nomor, atau supplier..."
          />
        }
      />
      <PromoList promos={promos} message={message} onView={({ id }) => onOpen(id)} />
      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + promos.length - 1}
        totalItems={data?.meta.total ?? 0}
        itemLabel="promo"
        more={more}
      />
      <InfoNote title="Ini untuk penjualan lewat Sales Order">Promo untuk jualan eceran di Kasir tetap dibuat di menu Event & Promo.</InfoNote>
      {isCreating && (
        <PromoForm
          branchId={branchId}
          promo={null}
          onClose={() => setIsCreating(false)}
          onSaved={({ id }) => {
            setIsCreating(false)
            onOpen(id)
          }}
        />
      )}
    </>
  )
}
