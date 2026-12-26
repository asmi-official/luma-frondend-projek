import Checkbox from '@mui/material/Checkbox'
import { useCabangs } from '../../../api/cabang'
import SegmentedChoice from '../../global/SegmentedChoice'

type BranchAccessPickerProps = {
  /** null = every branch, also the ones made later */
  value: string[] | null
  onChange: (value: string[] | null) => void
}

export default function BranchAccessPicker({ value, onChange }: BranchAccessPickerProps) {
  const { data, isLoading } = useCabangs({ page: 1, limit: 100 })

  const toggle = (id: string) => onChange(value?.includes(id) ? value.filter((other) => other !== id) : [...(value ?? []), id])

  return (
    <div className="flex w-full flex-col gap-2">
      <SegmentedChoice
        label="Cabang yang dibuka"
        options={[
          { value: 'all', label: 'Semua cabang' },
          { value: 'some', label: 'Pilih cabang' },
        ]}
        value={value ? 'some' : 'all'}
        onChange={(choice) => onChange(choice === 'all' ? null : [])}
      />
      {value && (
        <ul className="flex max-h-44 w-full flex-col overflow-y-auto rounded-xl border border-[#e9e9ea] px-1 py-1">
          {isLoading && <li className="px-3 py-2 text-sm text-[#8f99a7]">Memuat cabang...</li>}
          {data?.data.map(({ id, company_name }) => (
            <li key={id}>
              <label className="flex cursor-pointer items-center text-sm text-[#20242d]">
                <Checkbox size="small" checked={value.includes(id)} onChange={() => toggle(id)} />
                <span className="min-w-0 wrap-anywhere">{company_name}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
