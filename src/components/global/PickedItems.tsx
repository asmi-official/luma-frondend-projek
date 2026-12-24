type PickedItemsProps = {
  names: string[]
  /** What one item is, in lower case, e.g. "produk" */
  itemLabel: string
  onPick: () => void
}

/** What was ticked in a PickerDrawer, with the button that opens it */
export default function PickedItems({ names, itemLabel, onPick }: PickedItemsProps) {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl border border-[#e9e9ea] px-4 py-3">
      <p className="line-clamp-2 min-w-0 flex-1 text-sm break-words text-[#20242d]">
        {names.length === 0 ? `Belum ada ${itemLabel} dipilih` : `${names.length} ${itemLabel}: ${names.join(', ')}`}
      </p>
      <button type="button" onClick={onPick} className="shrink-0 text-sm font-semibold text-[#4e5bd6] hover:underline">
        {names.length === 0 ? 'Pilih' : 'Ubah'}
      </button>
    </div>
  )
}
