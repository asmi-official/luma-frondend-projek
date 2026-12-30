import TextField from '@mui/material/TextField'
import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useCabangs } from '../../api/cabang'
import { useCreatePurchase, useUpdatePurchase, type Purchase, type PurchaseStatus } from '../../api/purchase'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import { applyFieldErrors } from '../../lib/apiError'
import { EXPENSE_STATUSES, type ExpenseAttachment } from '../../pages/pengeluaran/types'
import { formatShortMonthDate } from '../../utils/date'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import DateTimeInput from '../global/DateTimeInput'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import RadioCards from '../global/RadioCards'
import SearchableSelect, { type SearchableSelectOption } from '../global/SearchableSelect'
import SimilarOrderNotice from '../inventory/SimilarOrderNotice'
import { newExpenseValues, savedExpenseValues, toFormField, toPurchasePayload, type ExpenseFormValues } from './expenseForm'
import ExpenseItemsField from './ExpenseItemsField'

const STATUS_DESCRIPTIONS: Record<PurchaseStatus, string> = {
  Draft: 'Masih bisa diubah',
  Selesai: 'Final, masuk total belanja',
  Void: 'Dibatalkan, terkunci',
}

const inputSx = {
  ...dialogInputSx,
  // A filled-in branch that cannot be changed must not look like a placeholder
  '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: '#6a7789' },
  '& .MuiOutlinedInput-root.Mui-disabled': { backgroundColor: '#f6f7f8', '& fieldset': { borderColor: '#e9e9ea' } },
}

const searchableSx = {
  ...inputSx,
  '& .MuiOutlinedInput-root': { ...inputSx['& .MuiOutlinedInput-root'], padding: '0 9px 0 0' },
  '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: '12px' },
  '& .MuiAutocomplete-endAdornment .MuiSvgIcon-root': { color: '#8f99a7' },
}

export type ExpenseFormTarget =
  | { mode: 'create' }
  /** Only a Draft can be edited */
  | { mode: 'edit'; purchase: Purchase }

const COPY = {
  create: {
    title: 'Catat Pengeluaran',
    description: 'Catat belanja barang dan biaya operasional agar pengeluaran cabang tetap terpantau.',
    saved: 'Pengeluaran berhasil dicatat',
  },
  edit: {
    title: 'Edit Pengeluaran',
    description: 'Ubah detail pengeluaran yang masih berstatus Draft.',
    saved: 'Pengeluaran berhasil diubah',
  },
}

type ExpenseFormDrawerProps = {
  target: ExpenseFormTarget | null
  onClose: () => void
  onSaved: (purchase: Purchase, message: { title: string; description: string }) => void
}

/** Create and edit form for an expense (same layout, only the copy and starting values differ) */
export default function ExpenseFormDrawer({ target, onClose, onSaved }: ExpenseFormDrawerProps) {
  const editingPurchase = target?.mode === 'edit' ? target.purchase : null
  const copy = COPY[target?.mode ?? 'create']
  const { control, handleSubmit, reset, setError, setValue, getValues } = useForm<ExpenseFormValues>({
    defaultValues: newExpenseValues(),
  })
  const [branchId, items] = useWatch({ control, name: ['branch', 'items'] })
  const createMutation = useCreatePurchase()
  const updateMutation = useUpdatePurchase()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  const [previewAttachment, setPreviewAttachment] = useState<ExpenseAttachment | null>(null)
  const [branchSearch, setBranchSearch] = useState('')
  const debouncedBranchSearch = useDebouncedValue(branchSearch.trim())
  const { data: cabangsData, isFetching: isBranchLoading } = useCabangs({
    search: debouncedBranchSearch || undefined,
    sort: 'company_name',
    order: 'asc',
    limit: 20,
  })
  const branchOptions: SearchableSelectOption[] = (cabangsData?.data ?? []).map((company) => ({
    value: company.id,
    label: company.company_cabang ? company.company_name : `${company.company_name} (Pusat)`,
  }))
  const { branches, activeBranch } = useActiveBranch()
  // The filled-in branch may be outside the 20 loaded options
  const fallbackBranch: SearchableSelectOption | null = editingPurchase?.company
    ? { value: editingPurchase.company.id, label: editingPurchase.company.company_name }
    : activeBranch && { value: activeBranch.id, label: branchLabel(activeBranch) }

  // Every time the drawer opens: an edit starts from the saved values, a new expense from empty ones
  useEffect(() => {
    if (!target) return
    reset(target.mode === 'edit' ? savedExpenseValues(target.purchase) : newExpenseValues())
    setBranchSearch('')
    setFormError(null)
  }, [target, reset])

  // Starts at the branch picked in the sidebar, or the only one there is; declared after the reset above, so it is not cleared by it
  useEffect(() => {
    if (target?.mode === 'create' && activeBranch && !getValues('branch')) setValue('branch', activeBranch.id)
  }, [target, activeBranch, getValues, setValue])

  const today = new Date().toLocaleDateString('en-CA')

  const handleError = (error: unknown) =>
    setFormError(
      applyFieldErrors(error, (field, message) => {
        const formField = toFormField(field)
        if (formField) setError(formField, { type: 'server', message })
        return formField !== null
      }),
    )

  const submit = (values: ExpenseFormValues) => {
    setFormError(null)
    const payload = toPurchasePayload(values)

    const handleSaved = (response: { data: Purchase }) =>
      onSaved(response.data, {
        title: copy.saved,
        description: editingPurchase
          ? `Perubahan ${response.data.purchase_number} telah disimpan`
          : `${response.data.purchase_number} disimpan dengan status ${response.data.status}`,
      })

    if (editingPurchase) {
      updateMutation.mutate({ id: editingPurchase.id, ...payload }, { onSuccess: handleSaved, onError: handleError })
    } else {
      createMutation.mutate(payload, { onSuccess: handleSaved, onError: handleError })
    }
  }

  return (
    <>
      <FormDrawer
        open={target !== null}
        onClose={onClose}
        title={copy.title}
        width={720}
        onSubmit={handleSubmit(submit)}
        submitLabel={isSaving ? 'Menyimpan...' : 'Simpan'}
        isSaving={isSaving}
      >
        <p className="w-full text-sm leading-[1.4] text-[#6a7789]">{copy.description}</p>

        <FormErrorMessage message={formError} />

        <p className="w-full text-sm leading-[1.4] font-semibold text-[#20242d]">Informasi Pengeluaran</p>

        <div className="flex w-full flex-col items-start gap-5 sm:flex-row sm:gap-4">
          <Controller
            control={control}
            name="date"
            rules={{ required: 'Tanggal belanja wajib diisi' }}
            render={({ field, fieldState }) => (
              <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-1">
                <FieldLabel required>Tanggal Belanja</FieldLabel>
                <DateTimeInput
                  type="date"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  max={today}
                  placeholder="Pilih tanggal belanja"
                  formatValue={formatShortMonthDate}
                  hasError={!!fieldState.error}
                />
                {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
              </div>
            )}
          />

          <Controller
            control={control}
            name="branch"
            rules={{ required: 'Cabang wajib diisi' }}
            render={({ field, fieldState }) => (
              <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-1">
                <FieldLabel required>Cabang</FieldLabel>
                <SearchableSelect
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  onBlur={field.onBlur}
                  options={branchOptions}
                  fallbackOption={fallbackBranch}
                  placeholder="Cari atau pilih cabang"
                  onSearchChange={setBranchSearch}
                  loading={isBranchLoading}
                  disabled={branches.length === 1 && !!field.value}
                  noOptionsText="Cabang tidak ditemukan"
                  error={fieldState.error?.message}
                  sx={searchableSx}
                />
              </div>
            )}
          />
        </div>

        <Controller
          control={control}
          name="supplier"
          render={({ field }) => (
            <div className="flex w-full flex-col gap-2">
              <FieldLabel>Supplier (Opsional)</FieldLabel>
              <TextField {...field} fullWidth placeholder="Contoh: Toko Plastik Jaya" sx={inputSx} />
            </div>
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <div className="flex w-full flex-col gap-2">
              <FieldLabel>Catatan (Opsional)</FieldLabel>
              <TextField
                {...field}
                fullWidth
                multiline
                placeholder="Tambahkan catatan pengeluaran"
                sx={{
                  ...inputSx,
                  '& .MuiOutlinedInput-root': {
                    ...inputSx['& .MuiOutlinedInput-root'],
                    padding: '12px',
                    minHeight: '96px',
                    alignItems: 'flex-start',
                  },
                  '& .MuiOutlinedInput-input': { padding: 0, lineHeight: 1.4 },
                }}
              />
            </div>
          )}
        />

        <p className="w-full text-sm leading-[1.4] font-semibold text-[#20242d]">Barang yang Dibeli</p>

        <ExpenseItemsField control={control} />
        {target?.mode === 'create' && <SimilarOrderNotice from="purchases" companyId={branchId} names={items.map(({ name }) => name)} />}

        <Controller
          control={control}
          name="invoice"
          render={({ field }) => (
            <div className="flex w-full flex-col gap-2">
              <FieldLabel>Foto / File Invoice (Opsional)</FieldLabel>
              <AttachmentUpload
                value={field.value}
                onChange={field.onChange}
                onPreview={setPreviewAttachment}
                // The API can replace a stored invoice but not remove it
                canRemove={!field.value || Boolean(field.value.file)}
              />
            </div>
          )}
        />

        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <div className="flex w-full flex-col gap-2">
              <FieldLabel required>Status</FieldLabel>
              <RadioCards
                options={EXPENSE_STATUSES.map((status) => ({ value: status, title: status, description: STATUS_DESCRIPTIONS[status] }))}
                value={field.value}
                onChange={field.onChange}
              />
              {field.value !== 'Draft' && (
                <p className="text-xs leading-[1.4] text-[#a65e00]">
                  {field.value === 'Void'
                    ? 'Pengeluaran Void tidak bisa diubah lagi setelah disimpan.'
                    : 'Pengeluaran Selesai langsung dihitung dalam total belanja dan tidak bisa diedit dari halaman ini.'}
                </p>
              )}
            </div>
          )}
        />
      </FormDrawer>

      <AttachmentPreviewModal
        attachment={previewAttachment}
        title="Invoice"
        onClose={() => setPreviewAttachment(null)}
      />
    </>
  )
}
