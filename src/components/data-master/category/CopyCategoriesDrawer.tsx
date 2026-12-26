import { useState, type FormEvent } from 'react'
import { useCopyCategories } from '../../../api/productCategory'
import { branchLabel, useActiveBranch } from '../../../hooks/useActiveBranch'
import { getApiErrorMessage } from '../../../lib/apiError'
import type { Category } from '../../../pages/data-master/category/types'
import CopyReport from '../../copy/CopyReport'
import CheckboxList from '../../global/CheckboxList'
import FieldLabel from '../../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../../global/FormDrawer'
import PickedItems from '../../global/PickedItems'
import RadioCards from '../../global/RadioCards'
import CategoryPickerDrawer, { type PickedCategory } from './CategoryPickerDrawer'
import MenuLink from '../../global/MenuLink'

/** One category from its card menu, or null to choose in the drawer */
export type CopyCategoriesTarget = { category: Category | null }

type CopyCategoriesDrawerProps = {
  /** Source branch */
  branchId: string
  target: CopyCategoriesTarget
  /** Notification of an earlier copy, to show its report above the form */
  reportId?: string | null
  onClose: () => void
}

const SCOPE_OPTIONS = [
  { value: 'all' as const, title: 'Semua kategori', description: 'Seluruh kategori cabang ini' },
  { value: 'picked' as const, title: 'Pilih kategori', description: 'Hanya yang kamu pilih' },
]

const EXISTING_OPTIONS = [
  { value: 'update' as const, title: 'Perbarui', description: 'Nama, deskripsi, dan ikon disamakan' },
  { value: 'skip' as const, title: 'Lewati', description: 'Hanya kategori baru yang masuk' },
]

/** Copies product categories of one branch to other branches. Closes once it has started, see CopyProgressCard */
export default function CopyCategoriesDrawer({ branchId, target, reportId, onClose }: CopyCategoriesDrawerProps) {
  const { branches } = useActiveBranch()
  const otherBranches = branches.filter((branch) => branch.id !== branchId)

  const [scope, setScope] = useState<'all' | 'picked'>(target.category ? 'picked' : 'all')
  const [categories, setCategories] = useState<PickedCategory[]>(target.category ? [target.category] : [])
  const [isPicking, setIsPicking] = useState(false)
  const [companyIds, setCompanyIds] = useState<string[]>(otherBranches.length === 1 ? [otherBranches[0].id] : [])
  const [existing, setExisting] = useState<'update' | 'skip'>('update')
  const [error, setError] = useState<string | null>(null)
  const copyCategories = useCopyCategories()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (scope === 'picked' && categories.length === 0) return setError('Pilih minimal 1 kategori')
    if (companyIds.length === 0) return setError('Pilih minimal 1 cabang tujuan')

    setError(null)
    copyCategories.mutate(
      {
        from_company_id: branchId,
        company_ids: companyIds,
        category_ids: scope === 'picked' ? categories.map((category) => category.id) : undefined,
        update_existing: existing === 'update',
      },
      { onSuccess: onClose, onError: (failure) => setError(getApiErrorMessage(failure)) },
    )
  }

  return (
    <>
      <FormDrawer
        open
        onClose={onClose}
        title="Salin Kategori ke Cabang Lain"
        width={520}
        onSubmit={handleSubmit}
        submitLabel={copyCategories.isPending ? 'Memulai...' : 'Salin Kategori'}
        isSaving={copyCategories.isPending}
      >
        {reportId && <CopyReport key={reportId} notificationId={reportId} />}
        <FormErrorMessage message={error} />

        <div className="flex w-full flex-col gap-2">
          <FieldLabel>Kategori yang disalin</FieldLabel>
          <RadioCards options={SCOPE_OPTIONS} value={scope} onChange={setScope} />
          {scope === 'picked' && (
            <PickedItems names={categories.map((category) => category.name)} itemLabel="kategori" onPick={() => setIsPicking(true)} />
          )}
        </div>

        <div className="flex w-full flex-col gap-2">
          <FieldLabel required>Ke cabang</FieldLabel>
          <CheckboxList
            options={otherBranches.map((branch) => ({ id: branch.id, label: branchLabel(branch) }))}
            itemLabel="cabang"
            value={companyIds}
            onChange={setCompanyIds}
          />
        </div>

        <div className="flex w-full flex-col gap-2">
          <FieldLabel>Kategori yang sudah ada di sana</FieldLabel>
          <RadioCards options={EXISTING_OPTIONS} value={existing} onChange={setExisting} />
        </div>

        <p className="w-full rounded-lg bg-[#f7f8fc] px-4 py-3 text-xs leading-[1.6] text-[#6a7789]">
          Yang tersalin hanya kategorinya. Setelah ini, salin produknya lewat Salin ke Cabang di <MenuLink menu="Produk" />.
        </p>
      </FormDrawer>

      <CategoryPickerDrawer
        open={isPicking}
        branchId={branchId}
        selected={categories}
        onClose={() => setIsPicking(false)}
        onConfirm={(picked) => {
          setCategories(picked)
          setIsPicking(false)
        }}
      />
    </>
  )
}
