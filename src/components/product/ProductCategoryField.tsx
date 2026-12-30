import { useEffect, useRef, useState } from 'react'
import { Controller, type Control, type UseFormSetValue } from 'react-hook-form'
import { useProductCategoryOptions } from '../../api/productCategory'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import type { ProductFormValues } from '../../pages/product/types'
import { RequiredMark } from './ProductFormFields'

function CategorySelect({
  branchId,
  value,
  onSelect,
}: {
  branchId: string | null
  value: string
  onSelect: (categoryId: string, categoryName: string) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const categoryOptions = useProductCategoryOptions(branchId)
  const selectedOption = categoryOptions.find((option) => option.value === value)
  const filteredOptions = search.trim()
    ? categoryOptions.filter((option) =>
        option.label.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : categoryOptions

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative flex w-full flex-col gap-1.5">
      <label className="flex items-center gap-[3px] text-[13px] font-medium text-[#20242d]">
        Kategori
        <RequiredMark />
      </label>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-[55px] w-full items-center justify-between rounded-xl border border-[#e9e9ea] px-3.5 text-left text-sm hover:border-[#c7c9ce]"
      >
        <span className={selectedOption ? 'text-[#20242d]' : 'text-[#8f99a7]'}>
          {selectedOption?.label ?? 'Pilih Kategori'}
        </span>
        <DynamicLucideIcon name="chevron-down" size={16} className="text-[#8f99a7]" />
      </button>

      {isOpen && (
        <div className="absolute top-full z-10 mt-1 flex w-full flex-col overflow-hidden rounded-xl border border-[#e9e9ea] bg-white shadow-lg">
          <div className="border-b border-[#f0f1f5] p-2">
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kategori..."
              className="w-full rounded-lg border border-[#e9e9ea] px-3 py-2 text-sm text-[#20242d] placeholder:text-[#8f99a7] focus:border-[#4e5bd6] focus:outline-none"
            />
          </div>

          <div className="flex max-h-[220px] flex-col overflow-y-auto">
            {filteredOptions.length === 0 && (
              <p className="px-3.5 py-3 text-sm text-[#8f99a7]">Tidak ada kategori ditemukan</p>
            )}
            {filteredOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onSelect(option.value, option.label)
                  setIsOpen(false)
                  setSearch('')
                }}
                className="flex w-full items-center px-3.5 py-2.5 text-left text-sm text-[#20242d] hover:bg-[#f7f8fc]"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function CategoryField({
  branchId,
  control,
  setValue,
}: {
  branchId: string | null
  control: Control<ProductFormValues>
  setValue: UseFormSetValue<ProductFormValues>
}) {
  return (
    <Controller
      control={control}
      name="category_id"
      rules={{ required: 'Kategori wajib diisi' }}
      render={({ field, fieldState }) => (
        <div className="flex w-full flex-col gap-1.5">
          <CategorySelect
            branchId={branchId}
            value={field.value}
            onSelect={(categoryId, categoryName) => {
              field.onChange(categoryId)
              setValue('category', categoryName)
            }}
          />
          {fieldState.error && (
            <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>
          )}
        </div>
      )}
    />
  )
}
