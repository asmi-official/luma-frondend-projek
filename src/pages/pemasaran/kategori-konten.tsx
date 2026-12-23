import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { Lock, Pencil, Trash2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useContentCategories, useDeleteContentCategory, useSaveContentCategory } from '../../api/marketingContents'
import ActionMenu from '../../components/global/ActionMenu'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import BranchPage from '../../components/global/BranchPage'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import FormDialog from '../../components/pemasaran/FormDialog'
import { dialogInputSx } from '../../components/pemasaran/formStyles'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../lib/apiError'
import type { ContentCategory } from './types'

type FormTarget = { mode: 'create' } | { mode: 'edit'; category: ContentCategory }

function CategoryRow({
  category,
  canManage,
  isMenuOpen,
  onToggleMenu,
  onEdit,
  onToggleActive,
  onDelete,
}: {
  category: ContentCategory
  canManage: boolean
  isMenuOpen: boolean
  onToggleMenu: () => void
  onEdit: () => void
  onToggleActive: () => void
  onDelete: () => void
}) {
  const editable = canManage && !category.is_default
  return (
    <div className={`flex w-full items-start gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4 ${category.active ? '' : 'opacity-60'}`}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edeffb]">
        <DynamicLucideIcon name="tag" size={16} className="text-[#4e5bd6]" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-[#20242d]">{category.value_param}</p>
          {category.is_default ? (
            <span className="flex items-center gap-1 rounded-lg bg-[#f5f6f7] px-2 py-0.5 text-[11px] font-medium text-[#6a7789]">
              <Lock size={10} /> Bawaan Luma
            </span>
          ) : (
            <span className="rounded-lg bg-[#edeffb] px-2 py-0.5 text-[11px] font-medium text-[#4e5bd6]">Buatan bisnis</span>
          )}
          {!category.active && <span className="rounded-lg bg-[#f5f6f7] px-2 py-0.5 text-[11px] text-[#8a929b]">Nonaktif</span>}
        </div>
        <p className="text-xs leading-[1.5] text-[#6a7789]">
          {category.description || 'Belum ada arahan. AI memakai nama kategori ini sebagai arahan caption.'}
        </p>
      </div>
      {editable && (
        <ActionMenu
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          ariaLabel={`Menu ${category.value_param}`}
          items={[
            { label: 'Edit', icon: <Pencil size={16} />, onClick: onEdit },
            {
              label: category.active ? 'Nonaktifkan' : 'Aktifkan',
              icon: <DynamicLucideIcon name={category.active ? 'power-off' : 'power'} size={16} />,
              onClick: onToggleActive,
            },
            { label: 'Hapus', icon: <Trash2 size={16} />, onClick: onDelete, destructive: true },
          ]}
        />
      )}
    </div>
  )
}

export default function ContentCategoryPage() {
  return <BranchPage pageTitle="Kategori Konten">{(branch) => <CategoryContent branchId={branch.id} />}</BranchPage>
}

function CategoryContent({ branchId }: { branchId: string }) {
  const categories = useContentCategories(branchId)
  const saveCategory = useSaveContentCategory()
  const deleteCategory = useDeleteContentCategory()
  const canManage = categories.data?.can_manage ?? false
  const rows = categories.data?.data ?? []
  const defaults = rows.filter((category) => category.is_default)
  const own = rows.filter((category) => !category.is_default)

  const [formTarget, setFormTarget] = useState<FormTarget | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [active, setActive] = useState(true)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ContentCategory | null>(null)
  const [dialogError, setDialogError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const openForm = (target: FormTarget) => {
    setOpenMenuId(null)
    setDialogError(null)
    setName(target.mode === 'edit' ? target.category.value_param : '')
    setDescription(target.mode === 'edit' ? (target.category.description ?? '') : '')
    setActive(target.mode === 'edit' ? target.category.active : true)
    setFormTarget(target)
  }

  const submit = () => {
    if (!formTarget) return
    if (!name.trim()) return setDialogError('Nama kategori wajib diisi')
    saveCategory.mutate(
      {
        id: formTarget.mode === 'edit' ? formTarget.category.id : undefined,
        name: name.trim(),
        description: description.trim(),
        active,
        company_id: branchId,
      },
      {
        onSuccess: ({ data }) => {
          setFormTarget(null)
          setToast({ message: formTarget.mode === 'edit' ? 'Kategori diubah' : 'Kategori dibuat', description: data.value_param })
        },
        onError: (error) => setDialogError(getApiErrorMessage(error)),
      },
    )
  }

  const toggleActive = (category: ContentCategory) => {
    setOpenMenuId(null)
    setActionError(null)
    saveCategory.mutate(
      { id: category.id, name: category.value_param, description: category.description ?? '', active: !category.active },
      {
        onSuccess: () =>
          setToast({
            message: category.active ? 'Kategori dinonaktifkan' : 'Kategori diaktifkan',
            description: category.active ? `${category.value_param} tidak muncul di pilihan kategori.` : `${category.value_param} bisa dipilih lagi.`,
          }),
        onError: (error) => setActionError(getApiErrorMessage(error)),
      },
    )
  }

  const renderList = (list: ContentCategory[]) => (
    <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
      {list.map((category) => (
        <CategoryRow
          key={category.id}
          category={category}
          canManage={canManage}
          isMenuOpen={openMenuId === category.id}
          onToggleMenu={() => setOpenMenuId((current) => (current === category.id ? null : category.id))}
          onEdit={() => openForm({ mode: 'edit', category })}
          onToggleActive={() => toggleActive(category)}
          onDelete={() => {
            setOpenMenuId(null)
            setDialogError(null)
            setDeleteTarget(category)
          }}
        />
      ))}
    </div>
  )

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Kategori Konten"
          description="Kategori mengarahkan gaya caption (formal, promo, edukasi...). Kategori tidak memengaruhi gambar."
          actionLabel={canManage ? 'Tambah Kategori' : undefined}
          onAction={canManage ? () => openForm({ mode: 'create' }) : undefined}
        />

        {!categories.isLoading && !canManage && (
          <div className="flex w-full items-start gap-3 rounded-xl border border-[#ebedf1] bg-[#f7f8fc] px-4 py-3">
            <Lock size={16} className="mt-0.5 shrink-0 text-[#6a7789]" />
            <p className="text-xs leading-[1.6] text-[#6a7789]">
              Kamu bisa memilih kategori saat membuat konten. Untuk menambah atau mengubah kategori, minta Owner memberi role-mu akses menu
              Kategori Konten.
            </p>
          </div>
        )}

        {(actionError || categories.isError) && (
          <div className="flex w-full items-start gap-3 rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3">
            <DynamicLucideIcon name="circle-alert" size={16} className="mt-0.5 shrink-0 text-[#c83e50]" />
            <p className="min-w-0 flex-1 text-xs leading-[1.6] text-[#c83e50]">{actionError ?? getApiErrorMessage(categories.error)}</p>
          </div>
        )}

        {categories.isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat kategori...</p>}

        {!categories.isLoading && !categories.isError && (
          <>
            <section className="flex w-full flex-col gap-3">
              <h2 className="text-sm font-semibold text-[#20242d]">Kategori Bisnismu</h2>
              {own.length > 0 ? (
                renderList(own)
              ) : (
                <MarketingEmptyCard
                  icon="tags"
                  title="Belum ada kategori buatan sendiri"
                  description="Tambah di sini, atau ketik nama kategori baru langsung saat membuat konten: kategori itu otomatis tersimpan."
                />
              )}
            </section>
            <section className="flex w-full flex-col gap-3">
              <h2 className="text-sm font-semibold text-[#20242d]">Bawaan Luma</h2>
              {renderList(defaults)}
            </section>
          </>
        )}
      </div>

      <FormDialog
        open={formTarget !== null}
        title={formTarget?.mode === 'edit' ? 'Edit Kategori' : 'Tambah Kategori'}
        description="Arahan dibaca AI saat menulis caption konten dengan kategori ini."
        confirmText="Simpan"
        isLoading={saveCategory.isPending}
        error={dialogError}
        onSubmit={submit}
        onClose={() => setFormTarget(null)}
      >
        <div className="flex w-full flex-col gap-2">
          <label className="text-sm font-medium text-[#20242d]">Nama Kategori</label>
          <TextField
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Mis. Promo Lebaran"
            slotProps={{ htmlInput: { maxLength: 100 } }}
            sx={dialogInputSx}
            fullWidth
          />
        </div>
        <div className="flex w-full flex-col gap-2">
          <label className="text-sm font-medium text-[#20242d]">Arahan Caption</label>
          <TextField
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Mis. hangat dan kekeluargaan, sebut diskon 20%, tanpa bahasa gaul"
            multiline
            minRows={3}
            slotProps={{ htmlInput: { maxLength: 500 } }}
            sx={dialogInputSx}
            fullWidth
          />
        </div>
        {formTarget?.mode === 'edit' && (
          <div className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] px-4 py-3">
            <p className="flex-1 text-sm font-medium text-[#20242d]">Aktif</p>
            <Switch checked={active} onChange={(event) => setActive(event.target.checked)} />
          </div>
        )}
      </FormDialog>

      <CustomConfirmModal
        open={deleteTarget !== null}
        title="Hapus Kategori?"
        description={
          <>
            Kategori <span className="font-medium">{deleteTarget?.value_param}</span> tidak bisa dipilih lagi. Konten lama tetap menampilkan
            kategorinya.
            {dialogError && <span className="mt-2 block text-[#c83e50]">{dialogError}</span>}
          </>
        }
        icon={<Trash2 size={22} />}
        confirmText="Ya, Hapus"
        isLoading={deleteCategory.isPending}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteCategory.mutate(deleteTarget.id, {
            onSuccess: () => (setDeleteTarget(null), setToast({ message: 'Kategori dihapus', description: deleteTarget.value_param })),
            onError: (error) => setDialogError(getApiErrorMessage(error)),
          })
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}
