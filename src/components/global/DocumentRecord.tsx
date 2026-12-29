const formatStep = (iso: string) => `${new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} WIB`

type DocumentRecordProps = {
  /** A step that did not happen, or was not kept yet at the time, has no name */
  steps: { label: string; by: string | null; at: string | null }[]
  /** Why it was cancelled */
  reason?: string | null
}

/** Who answers for each step of a document, and when, oldest first */
export default function DocumentRecord({ steps, reason }: DocumentRecordProps) {
  const done = steps
    .flatMap(({ label, by, at }) => (by && at ? [{ label, by, at }] : []))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const lines = [...done.map(({ label, by, at }) => `${label} ${by}, ${formatStep(at)}`), ...(reason ? [`Alasan: ${reason}`] : [])]
  if (lines.length === 0) return null
  return (
    <ul className="rounded-lg bg-[#fafafb] px-3 py-2 text-xs leading-[1.6] break-words text-[#5d6979]">
      {lines.map((line, index) => (
        <li key={index}>{line}</li>
      ))}
    </ul>
  )
}
