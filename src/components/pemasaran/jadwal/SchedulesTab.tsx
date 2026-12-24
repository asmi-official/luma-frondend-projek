import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDeleteMarketingSchedule, useSetMarketingScheduleActive } from '../../../api/marketingSchedules'
import { getApiErrorMessage } from '../../../lib/apiError'
import type { MarketingSchedule } from '../../../pages/pemasaran/types'
import CustomConfirmModal from '../../global/CustomConfirmModal'
import MarketingEmptyCard from '../MarketingEmptyCard'
import ScheduleCard from './ScheduleCard'
import { CountChips, FilterBar, NoMatch } from './ScheduleFilters'
import type { ToastMessage } from './schedulePage'
import { SCHEDULE_FILTERS, type useScheduleListFilters } from './useScheduleFilters'

type SchedulesTabProps = {
  isLoading: boolean
  schedules: MarketingSchedule[]
  filters: ReturnType<typeof useScheduleListFilters>
  categories: { id: string; value_param: string }[]
  onEdit: (schedule: MarketingSchedule) => void
  onError: (message: string | null) => void
  onDone: (toast: ToastMessage) => void
}

/** The repeating schedules, which can be edited, stopped and removed */
export default function SchedulesTab({ isLoading, schedules, filters, categories, onEdit, onError, onDone }: SchedulesTabProps) {
  const setActive = useSetMarketingScheduleActive()
  const deleteSchedule = useDeleteMarketingSchedule()
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<MarketingSchedule | null>(null)
  const [dialogError, setDialogError] = useState<string | null>(null)

  const toggleActive = (schedule: MarketingSchedule) => {
    setOpenMenuId(null)
    onError(null)
    setActive.mutate(
      { id: schedule.id, is_active: !schedule.is_active },
      {
        onSuccess: () =>
          onDone({
            message: schedule.is_active ? 'Jadwal dihentikan' : 'Jadwal diaktifkan',
            description: schedule.is_active ? 'Tayang yang belum terjadi dibatalkan.' : 'Konten dibuat lagi sebelum jam tayang berikutnya.',
          }),
        onError: (error) => onError(getApiErrorMessage(error)),
      },
    )
  }

  return (
    <>
      <section role="tabpanel" className="flex w-full flex-col gap-3">
        {schedules.length > 0 && (
          <>
            <FilterBar
              search={filters.search}
              onSearch={filters.setSearch}
              searchPlaceholder="Cari nama jadwal"
              category={filters.category}
              onCategory={filters.setCategory}
              categories={categories}
            />
            <CountChips options={SCHEDULE_FILTERS} value={filters.status} counts={filters.counts} onChange={filters.setStatus} />
          </>
        )}
        {isLoading && <p className="py-6 text-center text-sm text-[#8f99a7]">Memuat jadwal...</p>}
        {!isLoading && schedules.length > 0 && filters.visible.length === 0 && (
          <NoMatch
            label="Tidak ada jadwal yang cocok dengan filter ini."
            onReset={filters.isFiltered ? filters.reset : undefined}
          />
        )}
        {!isLoading && schedules.length === 0 && (
          <MarketingEmptyCard
            icon="calendar-plus"
            title="Belum ada jadwal"
            description="Pilih brief, akun yang boleh tayang, dan jam tayangnya. Kontennya dibuat otomatis oleh AI."
          />
        )}
        <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
          {filters.visible.map((schedule) => (
            <ScheduleCard
              key={schedule.id}
              schedule={schedule}
              isMenuOpen={openMenuId === schedule.id}
              onToggleMenu={() => setOpenMenuId((current) => (current === schedule.id ? null : schedule.id))}
              onEdit={() => {
                setOpenMenuId(null)
                onEdit(schedule)
              }}
              onToggleActive={() => toggleActive(schedule)}
              onDelete={() => {
                setOpenMenuId(null)
                setDialogError(null)
                setDeleteTarget(schedule)
              }}
            />
          ))}
        </div>
      </section>

      <CustomConfirmModal
        open={deleteTarget !== null}
        title="Hapus Jadwal?"
        description={
          <>
            Jadwal <span className="font-medium">{deleteTarget?.name}</span> dihapus dan tayang yang belum terjadi dibatalkan. Konten yang sudah
            dibuat tetap ada di menu Konten.
            {dialogError && <span className="mt-2 block text-[#c83e50]">{dialogError}</span>}
          </>
        }
        icon={<Trash2 size={22} />}
        confirmText="Ya, Hapus"
        isLoading={deleteSchedule.isPending}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteSchedule.mutate(deleteTarget.id, {
            onSuccess: () => {
              setDeleteTarget(null)
              onDone({
                message: 'Jadwal dihapus',
                description: deleteTarget.name,
              })
            },
            onError: (error) => setDialogError(getApiErrorMessage(error)),
          })
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}
