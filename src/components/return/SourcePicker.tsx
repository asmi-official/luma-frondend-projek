import { ChevronRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useQuery, type QueryKey, type UseQueryOptions } from '@tanstack/react-query'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatPacked, type Pack } from '../../utils/pack'
import DrawerPanel from '../global/DrawerPanel'
import { ToolbarSearch } from '../global/ListToolbar'

/** The newest are on top and the rest is found by searching */
const LIMIT = 20

type SourceQuery = { search?: string; company_id?: string; page: number; limit: number }

/** How a document is shown in the list */
export type ReturnSource = { no: string; party: string; goods: (Pack & { name: string; unit: string; rest: number })[]; note?: string }

type SourcePickerProps<T, K extends QueryKey> = {
  companyId?: string
  options: (query: SourceQuery) => Pick<UseQueryOptions<{ data: T[]; meta: { total: number } }, Error, { data: T[]; meta: { total: number } }, K>, 'queryKey' | 'queryFn'>
  describe: (source: T) => ReturnSource
  /** What the document is called: DO or PO */
  noun: string
  /** Which documents are listed, e.g. "Pilih DO yang barangnya rusak." */
  description: string
  /** Above the search, e.g. the kind of return */
  header?: ReactNode
  placeholder: string
  emptyText: string
  onPick: (source: T) => void
  onClose: () => void
}

/** A return always starts from the document its goods belong to */
export function SourcePicker<T extends { id: string }, K extends QueryKey>({ companyId, options, describe, noun, description, header, placeholder, emptyText, onPick, onClose }: SourcePickerProps<T, K>) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError } = useQuery(options({ search: keyword || undefined, company_id: companyId, page: 1, limit: LIMIT }))
  const sources = data?.data ?? []

  let message: string | null = null
  if (isLoading) message = `Memuat ${noun}...`
  else if (isError) message = `${noun} gagal dimuat. Silakan coba lagi.`
  else if (sources.length === 0) message = keyword ? `Tidak ada ${noun} yang cocok` : emptyText

  return (
    <DrawerPanel open onClose={onClose} title="Buat Return" description={description} width={520}>
      <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
        {header}
        <ToolbarSearch value={search} onChange={setSearch} placeholder={placeholder} />
        {message && <p className="py-10 text-center text-sm leading-[1.5] text-[#6a7789]">{message}</p>}
        <ul className="flex flex-col gap-3">
          {sources.map((source) => (
            <li key={source.id}>
              <SourceButton {...describe(source)} onClick={() => onPick(source)} />
            </li>
          ))}
        </ul>
        {(data?.meta.total ?? 0) > LIMIT && (
          <p className="text-center text-xs text-[#8f99a7]">
            Menampilkan {LIMIT} {noun} terakhir. Cari untuk menemukan yang lain.
          </p>
        )}
      </div>
    </DrawerPanel>
  )
}

function SourceButton({ no, party, goods, note, onClick }: ReturnSource & { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] p-4 text-left text-[13px] leading-[1.5] hover:border-[#4e5bd6]">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 break-words text-[#6a7789]">
        <span className="text-sm font-semibold break-all text-[#20242d]">{no}</span>
        <span className="text-[#20242d]">{party}</span>
        <span>{goods.filter(({ rest }) => rest > 0).map(({ name, rest, ...item }) => `${name} ${formatPacked({ ...item, quantity: rest })}`).join(', ')}</span>
        {note && <span>{note}</span>}
      </span>
      <ChevronRight size={18} className="shrink-0 text-[#8f99a7]" />
    </button>
  )
}
