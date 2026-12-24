import type { CopyResult } from '../../api/copyJob'

const COUNTS = [
  { key: 'copied' as const, label: 'baru' },
  { key: 'updated' as const, label: 'diperbarui' },
  { key: 'skipped' as const, label: 'dilewati' },
]

/** What a copy did in each target branch, with the categories that are missing there */
export default function CopyBranchResults({ results }: { results: CopyResult[] }) {
  return (
    <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
      {results.map((result) => (
        <li key={result.company_id} className="flex flex-col gap-1 rounded-lg border border-[#ebedf1] bg-white px-3 py-2 text-xs leading-[1.6] text-[#6a7789]">
          <p className="text-[13px] font-semibold break-words text-[#20242d]">{result.company_name}</p>
          <p>{COUNTS.map(({ key, label }) => `${result[key].toLocaleString('id-ID')} ${label}`).join(' · ')}</p>
          {!!result.missing_categories?.length && (
            <p className="break-words text-[#8a5a3c]">
              Kategori yang belum ada: {result.missing_categories.map(({ name, products }) => `${name} (${products} produk)`).join(', ')}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
