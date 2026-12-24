import { useState } from 'react'
import type { CopyResult } from '../../api/copyJob'
import { describeCounts, shortenList } from './copySummary'

const MAX_CATEGORIES = 3
const MAX_BRANCHES = 3
const MORE_CLASS = 'font-semibold whitespace-nowrap text-[#4e5bd6] hover:text-[#3f4bc0]'

function BranchResult({ result }: { result: CopyResult }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const missing = result.missing_categories ?? []
  const { shown, hidden } = shortenList(missing, isExpanded ? missing.length : MAX_CATEGORIES)

  return (
    <li className="flex flex-col">
      <p className="flex justify-between gap-3">
        <span className="min-w-0 font-semibold break-words text-[#20242d]">{result.company_name}</span>
        <span className="shrink-0 text-right">{describeCounts(result)}</span>
      </p>
      {missing.length > 0 && (
        <p className="break-words">
          {missing.length.toLocaleString('id-ID')} kategori belum ada: {shown.map(({ name }) => name).join(', ')}
          {hidden > 0 && (
            <>
              {', '}
              <button type="button" onClick={() => setIsExpanded(true)} className={MORE_CLASS}>
                +{hidden.toLocaleString('id-ID')} lainnya
              </button>
            </>
          )}
        </p>
      )}
    </li>
  )
}

/** One or two lines per target branch; long lists of branches and categories open on request */
export default function CopyBranchResults({ results }: { results: CopyResult[] }) {
  const [isExpanded, setIsExpanded] = useState(false)
  // The branches that need attention first
  const sorted = [...results].sort((a, b) => (b.without_category ?? 0) - (a.without_category ?? 0))
  const { shown, hidden } = shortenList(sorted, isExpanded ? sorted.length : MAX_BRANCHES)

  return (
    <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto">
      {shown.map((result) => (
        <BranchResult key={result.company_id} result={result} />
      ))}
      {hidden > 0 && (
        <li>
          <button type="button" onClick={() => setIsExpanded(true)} className={MORE_CLASS}>
            +{hidden.toLocaleString('id-ID')} cabang lainnya
          </button>
        </li>
      )}
    </ul>
  )
}
