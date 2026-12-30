import { ReceiptText } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { debitNoteDetailOptions, debitNotesOptions, type DebitNote, type DebitNoteStage } from '../../api/debitNote'
import type { TradePromoDetail } from '../../api/tradePromo'
import { CreateDebitNote } from '../../components/debit-note/CreateDebitNote'
import { DebitNoteDrawer } from '../../components/debit-note/DebitNoteDrawer'
import { DebitNoteList } from '../../components/debit-note/DebitNoteList'
import { PickPromo } from '../../components/debit-note/PickPromo'
import BranchFilter from '../../components/global/BranchFilter'
import DashboardLayout from '../../components/global/DashboardLayout'
import DetailMissingNotice from '../../components/global/DetailMissingNotice'
import EmptyState from '../../components/global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import SegmentedChoice from '../../components/global/SegmentedChoice'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDetailView } from '../../hooks/useDetailParam'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

const STAGES: { value: DebitNoteStage; label: string }[] = [
  { value: 'running', label: 'Berjalan' },
  { value: 'checking', label: 'Perlu Dicek' },
  { value: 'history', label: 'History' },
]

const EMPTY_TEXT: Record<DebitNoteStage, { title: string; description: string }> = {
  running: { title: 'Tidak ada klaim yang berjalan', description: 'Tekan Buat Debit Note untuk menagih promo atau bonus yang ditanggung supplier.' },
  checking: { title: 'Tidak ada yang perlu dicek', description: 'Bukti bayar atau barang pengganti dari supplier muncul di sini untuk kamu setujui.' },
  history: { title: 'Belum ada history', description: 'Debit note yang lunas atau dibatalkan tersimpan di sini.' },
}

const TITLE = 'Debit & Credit Note'

/** Claims to suppliers, until the business agreed that they are paid */
export default function DebitNotes() {
  const pageSize = usePageSize()
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [stage, setStage] = useState<DebitNoteStage>('running')
  const [search, setSearch] = useState('')
  const [isPicking, setIsPicking] = useState(false)
  const [promo, setPromo] = useState<TradePromoDetail | null>(null)
  const { view: selected, setView: setSelected, isMissing, dismissMissing } = useDetailView<DebitNote, string[]>(debitNoteDetailOptions)
  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError, more } = usePagedQuery((page) => debitNotesOptions({ stage, search: keyword || undefined, company_id: branchId ?? undefined, page, limit: pageSize }), page)
  const notes = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = notes.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  const changeStage = (next: DebitNoteStage) => {
    setStage(next)
    setPage(1)
  }

  let message: ReactNode = null
  if (isLoading) message = <p className="py-14 text-center text-sm text-[#6a7789]">Memuat debit note...</p>
  else if (isError) message = <p className="py-14 text-center text-sm text-[#d1293d]">Debit note gagal dimuat. Silakan coba lagi.</p>
  else if (notes.length === 0) message = keyword ? <p className="py-14 text-center text-sm text-[#6a7789]">Tidak ada debit note yang cocok</p> : <EmptyState icon={<ReceiptText size={24} />} {...EMPTY_TEXT[stage]} />

  return (
    <DashboardLayout pageTitle={TITLE}>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title={TITLE} description="Tagih promo dan bonus yang ditanggung supplier, sampai lunas." actionLabel="Buat Debit Note" onAction={() => setIsPicking(true)} />
        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}
        <div className="w-full sm:max-w-md">
          <SegmentedChoice label="Tahap debit note" options={STAGES} value={stage} onChange={changeStage} />
        </div>
        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari nomor, supplier, atau promo..."
            />
          }
        >
          {branches.length > 1 && <BranchFilter />}
        </ListToolbar>
        <DebitNoteList notes={notes} message={message} onView={setSelected} />
        <Pagination
          page={currentPage}
          totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeStart === 0 ? 0 : rangeStart + notes.length - 1}
          totalItems={data?.meta.total ?? 0}
          itemLabel="debit note"
          more={more}
        />
      </div>

      {selected && <DebitNoteDrawer key={selected.id} noteId={selected.id} onClose={() => setSelected(null)} />}
      {isPicking && !promo && <PickPromo branchId={branchId} onClose={() => setIsPicking(false)} onPicked={setPromo} />}
      {promo && (
        <CreateDebitNote
          promo={promo}
          onClose={() => setPromo(null)}
          onCreated={(note) => {
            setPromo(null)
            setIsPicking(false)
            changeStage('running')
            setSelected(note)
          }}
        />
      )}
    </DashboardLayout>
  )
}
