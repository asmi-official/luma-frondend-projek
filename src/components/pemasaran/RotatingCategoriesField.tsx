import { Plus, X } from 'lucide-react'
import type { ContentCategory } from '../../pages/pemasaran/types'
import { CategoryField, type CategoryValue } from './PublishFields'

const MAX_CATEGORIES = 7

type RotatingCategoriesFieldProps = {
  /** null = a row not filled in yet */
  value: (CategoryValue | null)[]
  onChange: (value: (CategoryValue | null)[]) => void
  options: ContentCategory[]
  canType: boolean
}

/** One category for every post, or several that take turns: a different one each publishing day, from top to bottom */
export default function RotatingCategoriesField({ value, onChange, options, canType }: RotatingCategoriesFieldProps) {
  const isRotating = value.length > 1
  // a category already used by another row is not offered again
  const optionsFor = (index: number) =>
    options.filter((option) => !value.some((item, i) => i !== index && item && 'id' in item && item.id === option.id))

  return (
    <div className="flex w-full flex-col gap-2">
      {value.map((category, index) => (
        <div key={index} className="flex w-full items-center gap-2">
          {isRotating && <span className="w-12 shrink-0 text-xs text-[#6a7789]">Hari {index + 1}</span>}
          <div className="min-w-0 flex-1">
            <CategoryField
              value={category}
              onChange={(picked) => onChange(value.map((item, i) => (i === index ? picked : item)))}
              options={optionsFor(index)}
              canType={canType}
            />
          </div>
          {isRotating && (
            <button
              type="button"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
              aria-label={`Hapus kategori hari ${index + 1}`}
              className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f5f6f7]"
            >
              <X size={14} />
            </button>
          )}
        </div>
      ))}
      {value.length < MAX_CATEGORIES && (
        <button
          type="button"
          onClick={() => onChange([...value, null])}
          className="flex h-10 w-fit items-center gap-1 rounded-lg border border-dashed border-[#c7c9ce] px-3 text-sm text-[#4e5bd6] hover:bg-[#f7f8fc]"
        >
          <Plus size={14} /> Kategori bergantian
        </button>
      )}
      {isRotating && (
        <p className="text-xs leading-[1.5] text-[#8f99a7]">Berganti tiap hari tayang, lalu kembali ke hari 1. Semua konten di hari yang sama memakai kategori yang sama.</p>
      )}
    </div>
  )
}
