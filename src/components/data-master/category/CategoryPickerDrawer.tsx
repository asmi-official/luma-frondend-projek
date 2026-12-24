import { useState } from 'react'
import { useProductCategories, type ProductCategory } from '../../../api/productCategory'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import PickerDrawer, { PickerMessage, PickerPanel, PickerRow } from '../../global/PickerDrawer'

export type PickedCategory = { id: string; name: string }

type CategoryPickerDrawerProps = {
  open: boolean
  branchId: string
  selected: PickedCategory[]
  onClose: () => void
  onConfirm: (selected: PickedCategory[]) => void
}

/** Tick product categories of one branch */
export default function CategoryPickerDrawer({ open, ...content }: CategoryPickerDrawerProps) {
  return (
    <PickerDrawer open={open} onClose={content.onClose}>
      <PickerContent {...content} />
    </PickerDrawer>
  )
}

function PickerContent({ branchId, selected, onClose, onConfirm }: Omit<CategoryPickerDrawerProps, 'open'>) {
  const [draft, setDraft] = useState<PickedCategory[]>(selected)
  const [search, setSearch] = useState('')
  const { categories, isLoading } = useProductCategories(branchId)
  const keyword = search.trim().toLowerCase()
  const shown = categories.filter((category) => category.value_param.toLowerCase().includes(keyword))

  const toggle = ({ id, value_param }: ProductCategory) =>
    setDraft((current) =>
      current.some((item) => item.id === id) ? current.filter((item) => item.id !== id) : [...current, { id, name: value_param }],
    )

  return (
    <PickerPanel
      title="Pilih Kategori"
      itemLabel="kategori"
      count={draft.length}
      search={search}
      onSearch={setSearch}
      onClose={onClose}
      onConfirm={() => onConfirm(draft)}
    >
      {isLoading && <PickerMessage>Memuat kategori...</PickerMessage>}
      {!isLoading && shown.length === 0 && <PickerMessage>Tidak ada kategori ditemukan</PickerMessage>}

      {shown.map((category) => (
        <PickerRow
          key={category.id}
          isSelected={draft.some((item) => item.id === category.id)}
          onToggle={() => toggle(category)}
          leading={<CategoryIcon category={category} />}
          title={category.value_param}
          detail={category.description}
        />
      ))}
    </PickerPanel>
  )
}

function CategoryIcon({ category: { icon, color_icon } }: { category: ProductCategory }) {
  const color = color_icon ?? '#4e5bd6'
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}1a` }}>
      <DynamicLucideIcon name={icon ?? 'tags'} size={18} style={{ color }} />
    </span>
  )
}
