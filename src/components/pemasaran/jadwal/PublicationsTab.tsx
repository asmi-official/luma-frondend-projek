import TextField from '@mui/material/TextField'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePublicationAction } from '../../../api/marketingSchedules'
import { getApiErrorMessage } from '../../../lib/apiError'
import type { MarketingPublication } from '../../../pages/pemasaran/types'
import CustomConfirmModal from '../../global/CustomConfirmModal'
import { dialogInputSx } from '../../global/inputStyles'
import FormDialog from '../FormDialog'
import MarketingEmptyCard from '../MarketingEmptyCard'
import PublicationRow from './PublicationRow'
import TikTokPostDialog from './TikTokPostDialog'
import { PUBLICATION_FILTERS } from './publicationStatus'
import { CountChips, FilterBar, NoMatch } from './ScheduleFilters'
import { formatDateTime, formatDayLabel } from './scheduleFormat'
import { HISTORY_DAYS, type ToastMessage } from './schedulePage'
import type { usePublicationFilters } from './useScheduleFilters'

type PublicationsTabProps = {
  isHistory: boolean
  isLoading: boolean
  publications: MarketingPublication[]
  filters: ReturnType<typeof usePublicationFilters>
  categories: { id: string; value_param: string }[]
  onError: (message: string | null) => void
  onDone: (toast: ToastMessage) => void
}

/** Akan Tayang and Riwayat: publications per day, with what the owner can do about each of them */
export default function PublicationsTab({ isHistory, isLoading, publications, filters, categories, onError, onDone }: PublicationsTabProps) {
  const navigate = useNavigate()
  const publicationAction = usePublicationAction()
  // what will be removed from the list: one row, or everything this filter shows
  const [removeTarget, setRemoveTarget] = useState<{ ids: string[]; label: string } | null>(null)
  const [markTarget, setMarkTarget] = useState<MarketingPublication | null>(null)
  const [tiktokTarget, setTiktokTarget] = useState<MarketingPublication | null>(null)
  const [permalink, setPermalink] = useState('')
  const [dialogError, setDialogError] = useState<string | null>(null)

  const runAction = (input: Parameters<typeof publicationAction.mutate>[0], success: { message: string; description: string }) => {
    onError(null)
    publicationAction.mutate(input, {
      onSuccess: () => onDone(success),
      onError: (error) => onError(getApiErrorMessage(error)),
    })
  }

  const copyCaption = async (publication: MarketingPublication) => {
    try {
      await navigator.clipboard.writeText(publication.content?.caption ?? '')
      onDone({
        message: 'Caption disalin',
        description: 'Tempel saat mengunggah di aplikasinya.',
      })
    } catch {
      onError('Caption gagal disalin. Salin dari menu Konten.')
    }
  }

  return (
    <>
      <section role="tabpanel" className="flex w-full flex-col gap-3">
        {publications.length > 0 && (
          <>
            <FilterBar
              search={filters.search}
              onSearch={filters.setSearch}
              searchPlaceholder="Cari akun, jadwal, atau ide konten"
              category={filters.category}
              onCategory={filters.setCategory}
              categories={categories}
            />
            <CountChips options={PUBLICATION_FILTERS} value={filters.status} counts={filters.counts} onChange={filters.setStatus} />
            {['failed', 'skipped', 'published'].includes(filters.status) && filters.deletableIds.length > 0 && (
              <div className="flex w-full justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDialogError(null)
                    setRemoveTarget({
                      ids: filters.deletableIds,
                      label: `${filters.deletableIds.length} tayang ${PUBLICATION_FILTERS.find((item) => item.key === filters.status)?.label.toLowerCase()}`,
                    })
                  }}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-[#f2c7ce] px-3 text-xs font-medium text-[#c83e50] hover:bg-[#fdedef]"
                >
                  <Trash2 size={14} /> Hapus semua ({filters.deletableIds.length})
                </button>
              </div>
            )}
          </>
        )}
        {isLoading && <p className="py-6 text-center text-sm text-[#8f99a7]">Memuat jadwal tayang...</p>}
        {!isLoading && publications.length > 0 && filters.groups.length === 0 && (
          <NoMatch
            label="Tidak ada tayang yang cocok dengan filter ini."
            onReset={filters.isFiltered ? filters.reset : undefined}
          />
        )}
        {!isLoading && publications.length === 0 && (
          <MarketingEmptyCard
            icon={isHistory ? 'history' : 'calendar-clock'}
            title={isHistory ? 'Belum ada riwayat tayang' : 'Belum ada tayang'}
            description={
              isHistory
                ? `Postingan yang sudah lewat jam tayangnya dalam ${HISTORY_DAYS} hari terakhir muncul di sini, lengkap dengan status dan link post.`
                : 'Konten disiapkan AI sebelum jam tayang (±2 jam bila semua akunnya Otomatis, ±24 jam bila ada akun Manual yang perlu disetujui) dan muncul di sini.'
            }
          />
        )}
        {filters.groups.map(([key, items]) => (
          <div key={key} className="flex w-full flex-col gap-2">
            <p className="text-xs font-medium text-[#6a7789]">{formatDayLabel(items[0]!.scheduled_at)}</p>
            {items.map((publication) => (
              <PublicationRow
                key={publication.id}
                publication={publication}
                busy={publicationAction.isPending}
                onReview={() => navigate('/pemasaran/konten')}
                onSetUpTikTok={() => setTiktokTarget(publication)}
                onCopyCaption={() => void copyCaption(publication)}
                onRetry={() =>
                  runAction(
                    { action: 'retry', id: publication.id },
                    {
                      message: 'Dijadwalkan ulang',
                      description: 'Luma mencoba memosting lagi dalam beberapa saat.',
                    },
                  )
                }
                onCancel={() =>
                  runAction(
                    { action: 'cancel', id: publication.id },
                    {
                      message: 'Tayang dibatalkan',
                      description: `${publication.account?.account_name ?? 'Akun'} tidak akan diposting.`,
                    },
                  )
                }
                onMarkPublished={() => {
                  setDialogError(null)
                  setPermalink('')
                  setMarkTarget(publication)
                }}
                onDelete={() => {
                  setDialogError(null)
                  setRemoveTarget({
                    ids: [publication.id],
                    label: `tayang ${publication.account?.account_name ?? ''} (${formatDateTime(publication.scheduled_at)})`,
                  })
                }}
              />
            ))}
          </div>
        ))}
      </section>

      {tiktokTarget && (
        <TikTokPostDialog
          publication={tiktokTarget}
          onClose={() => setTiktokTarget(null)}
          onSaved={() => {
            setTiktokTarget(null)
            onDone({
              message: 'Posting TikTok disetujui',
              description: 'Setelah dikirim, videonya bisa perlu beberapa menit sampai muncul di profil TikTok.',
            })
          }}
        />
      )}

      <FormDialog
        open={markTarget !== null}
        title="Tandai Sudah Tayang"
        description="Untuk konten yang kamu unggah sendiri. Link post opsional."
        confirmText="Tandai"
        isLoading={publicationAction.isPending}
        error={dialogError}
        onSubmit={() => {
          if (!markTarget) return
          publicationAction.mutate(
            {
              action: 'mark-published',
              id: markTarget.id,
              permalink: permalink.trim(),
            },
            {
              onSuccess: () => {
                setMarkTarget(null)
                onDone({
                  message: 'Ditandai sudah tayang',
                  description: markTarget.account?.account_name ?? '',
                })
              },
              onError: (error) => setDialogError(getApiErrorMessage(error)),
            },
          )
        }}
        onClose={() => setMarkTarget(null)}
      >
        <TextField
          autoFocus
          value={permalink}
          onChange={(event) => setPermalink(event.target.value)}
          placeholder="https://www.tiktok.com/@akun/..."
          sx={dialogInputSx}
          fullWidth
        />
      </FormDialog>

      <CustomConfirmModal
        open={removeTarget !== null}
        title="Hapus dari Daftar?"
        description={
          <>
            <span className="font-medium">{removeTarget?.label}</span> dihapus dari daftar tayang. Postingan yang sudah tayang di Instagram, Facebook,
            atau TikTok tidak ikut terhapus.
            {dialogError && <span className="mt-2 block text-[#c83e50]">{dialogError}</span>}
          </>
        }
        icon={<Trash2 size={22} />}
        confirmText="Ya, Hapus"
        isLoading={publicationAction.isPending}
        onConfirm={() => {
          if (!removeTarget) return
          publicationAction.mutate(
            { action: 'delete', ids: removeTarget.ids },
            {
              onSuccess: () => {
                setRemoveTarget(null)
                onDone({ message: 'Dihapus dari daftar', description: `${removeTarget.ids.length} tayang dihapus.` })
              },
              onError: (error) => setDialogError(getApiErrorMessage(error)),
            },
          )
        }}
        onCancel={() => setRemoveTarget(null)}
      />
    </>
  )
}
