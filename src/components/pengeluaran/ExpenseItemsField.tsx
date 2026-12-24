import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { ChevronDown, Plus, Trash2 } from 'lucide-react'
import { Controller, useFieldArray, useWatch, type Control } from 'react-hook-form'
import { formatRupiah, parseRupiah } from '../../utils/currency'
import { dialogInputSx } from '../global/inputStyles'
import { emptyItem, type ExpenseFormValues } from './expenseForm'

const UNIT_OPTIONS = ['pcs', 'pak', 'kg', 'gram', 'liter', 'ml', 'botol', 'karung', 'galon', 'sachet', 'roll', 'set', 'unit', 'kali', 'bulan']

// The item table uses 44px-high fields
const cellSx = {
  ...dialogInputSx,
  '& .MuiOutlinedInput-input': { padding: '0 12px', height: '42px', lineHeight: 1.4 },
  // Same selector strength as MUI's own select rule (which sets height: auto), so the select stays 44px high
  '& .MuiSelect-select.MuiInputBase-input.MuiOutlinedInput-input': {
    display: 'flex',
    alignItems: 'center',
    height: '42px',
    minHeight: 0,
    padding: '0 32px 0 12px',
    boxSizing: 'border-box',
  },
  '& .MuiSelect-icon': { right: '8px', color: '#8f99a7' },
  '& .MuiInputAdornment-root': { mr: '4px', '& p': { fontSize: '14px', color: '#20242d' } },
  '& .MuiOutlinedInput-root.MuiInputBase-adornedStart': { paddingLeft: '12px' },
  '& .MuiOutlinedInput-root.MuiInputBase-adornedStart .MuiOutlinedInput-input': { paddingLeft: 0 },
}

function UnitChevron({ className }: { className?: string }) {
  return <ChevronDown size={18} strokeWidth={1} absoluteStrokeWidth className={className} />
}

const formatTotal = (amount: number) => `Rp ${amount.toLocaleString('id-ID')}`

type ItemProps = { control: Control<ExpenseFormValues>; index: number }

function UnitField({ control, index }: ItemProps) {
  return (
    <Controller
      control={control}
      name={`items.${index}.unit`}
      rules={{ required: 'Wajib' }}
      render={({ field, fieldState }) => (
        <Autocomplete
          // A unit saved earlier that is not in the list stays selectable
          options={field.value && !UNIT_OPTIONS.includes(field.value) ? [field.value, ...UNIT_OPTIONS] : UNIT_OPTIONS}
          value={field.value || null}
          onChange={(_, unit) => field.onChange(unit ?? '')}
          onBlur={field.onBlur}
          disableClearable={Boolean(field.value)}
          autoHighlight
          openOnFocus
          noOptionsText="Tidak ada"
          popupIcon={<UnitChevron />}
          sx={{ width: '88px', flexShrink: 0, order: { xs: 1, sm: 0 } }}
          slotProps={{
            // The field is narrow, so the list opens wider than it
            popper: { style: { minWidth: 140 }, placement: 'bottom-start' },
            listbox: { sx: { fontSize: '14px' } },
            paper: { sx: { borderRadius: '12px', mt: '4px', boxShadow: '0 10px 25px rgba(0,0,0,0.08)' } },
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Cari"
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
              sx={{
                ...cellSx,
                '& .MuiOutlinedInput-root': {
                  ...cellSx['& .MuiOutlinedInput-root'],
                  height: '44px',
                  padding: '0 28px 0 12px !important',
                },
                '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: 0, height: '42px', minWidth: 0 },
                '& .MuiAutocomplete-endAdornment': { right: '6px' },
                '& .MuiAutocomplete-popupIndicator': { color: '#8f99a7', p: '2px' },
              }}
            />
          )}
        />
      )}
    />
  )
}

/** The bought items with their subtotals, and the total of the expense */
export default function ExpenseItemsField({ control }: { control: Control<ExpenseFormValues> }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchedItems = useWatch({ control, name: 'items' }) ?? []
  const subtotals = watchedItems.map((item) => (Number(item?.quantity) || 0) * (item?.price || 0))
  const total = subtotals.reduce((sum, value) => sum + value, 0)

  return (
    <>
      <div className="flex w-full flex-col items-start overflow-hidden rounded-xl border border-[#ebedf1] bg-white">
        <div className="hidden sm:flex w-full items-start gap-2 bg-[#fafafb] px-3 py-2.5 text-xs leading-[1.4] font-medium text-[#797c81]">
          <p className="min-w-0 flex-1">Produk / Barang</p>
          <p className="w-[72px] shrink-0">Jumlah</p>
          <p className="w-[88px] shrink-0">Satuan</p>
          <p className="w-[120px] shrink-0">Harga Satuan</p>
          <p className="w-[104px] shrink-0 text-right">Subtotal</p>
          <p className="w-8 shrink-0" />
        </div>

        {fields.map((itemField, index) => (
          <div
            key={itemField.id}
            className="flex w-full flex-wrap items-start gap-2 border-b border-[#ebedf1] p-3 last:border-b-0 sm:flex-nowrap"
          >
            <Controller
              control={control}
              name={`items.${index}.name`}
              rules={{ validate: (value) => value.trim() !== '' || 'Nama barang wajib diisi' }}
              render={({ field: { ref, ...field }, fieldState }) => (
                <TextField
                  {...field}
                  // The ref must reach the <input>, so "Tambah Barang" can focus (and scroll to) the new row
                  inputRef={ref}
                  placeholder="Nama barang"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  // On phones the name shares its line with the delete button only
                  sx={{ ...cellSx, flex: { xs: '1 1 calc(100% - 40px)', sm: 1 }, minWidth: 0 }}
                />
              )}
            />

            <Controller
              control={control}
              name={`items.${index}.quantity`}
              rules={{
                validate: (value) => {
                  const amount = Number(value)
                  return (Number.isInteger(amount) && amount > 0) || 'Min. 1'
                },
              }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ''))}
                  placeholder="0"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': 'Jumlah' } }}
                  sx={{ ...cellSx, width: '72px', flexShrink: 0, order: { xs: 1, sm: 0 } }}
                />
              )}
            />

            <UnitField control={control} index={index} />


            <Controller
              control={control}
              name={`items.${index}.price`}
              rules={{ validate: (value) => value > 0 || 'Wajib diisi' }}
              render={({ field, fieldState }) => (
                <TextField
                  value={formatRupiah(field.value)}
                  onChange={(e) => field.onChange(parseRupiah(e.target.value))}
                  onBlur={field.onBlur}
                  placeholder="0"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    input: { startAdornment: <InputAdornment position="start">Rp</InputAdornment> },
                    htmlInput: { inputMode: 'numeric', 'aria-label': 'Harga satuan' },
                  }}
                  sx={{ ...cellSx, flex: { xs: '1 1 0', sm: '0 0 120px' }, minWidth: 0, order: { xs: 1, sm: 0 } }}
                />
              )}
            />

            <p className="order-1 flex w-full items-center justify-between text-sm leading-[1.4] font-semibold whitespace-nowrap text-[#20242d] sm:order-none sm:h-11 sm:w-[104px] sm:shrink-0 sm:justify-end">
              <span className="text-xs font-medium text-[#797c81] sm:hidden">Subtotal</span>
              {formatTotal(subtotals[index] ?? 0)}
            </p>

            <button
              type="button"
              onClick={() => remove(index)}
              disabled={fields.length === 1}
              aria-label={`Hapus barang ${index + 1}`}
              title={fields.length === 1 ? 'Minimal 1 barang' : 'Hapus barang'}
              className="flex h-11 w-8 shrink-0 items-center justify-center rounded-md text-[#d1293d] hover:bg-[#fdedef] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Trash2 size={18} strokeWidth={1} absoluteStrokeWidth />
            </button>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outlined"
        onClick={() => append({ ...emptyItem })}
        startIcon={<Plus size={18} strokeWidth={1} absoluteStrokeWidth />}
        sx={{
          height: '32px',
          px: '16px',
          textTransform: 'none',
          borderRadius: '8px',
          borderColor: '#4e5bd6',
          color: '#4e5bd6',
          bgcolor: '#fdfeff',
          fontWeight: 600,
          '& .MuiButton-startIcon': { mr: '4px', ml: 0 },
          '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
        }}
      >
        Tambah Barang
      </Button>

      <div className="flex w-full items-center gap-4 rounded-2xl border border-[#dcdef7] bg-[#edeffb] px-5 py-4 leading-[1.4] whitespace-nowrap">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1 font-medium">
          <p className="text-xs text-[#6a7789]">Ringkasan Pengeluaran</p>
          <p className="text-sm text-[#20242d]">{fields.length} barang</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <p className="text-xs font-medium text-[#6a7789]">Total Pengeluaran</p>
          <p className="text-lg font-semibold text-[#4e5bd6]">{formatTotal(total)}</p>
        </div>
      </div>
    </>
  )
}
