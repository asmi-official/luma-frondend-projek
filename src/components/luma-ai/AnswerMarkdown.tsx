import type { ReactNode } from 'react'

/**
 * Shows an Analis AI answer: paragraphs, bullet or numbered lists, headings, **bold** and pipe tables, the parts
 * of markdown the analyst writes. Text only (no HTML is interpreted), so an answer cannot inject markup.
 */

function inline(text: string): ReactNode[] {
  // **bold** and `code`
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[#20242d]">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={i} className="rounded bg-[#f1f2f6] px-1 py-0.5 text-[12px]">
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())

const isTableSeparator = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line)

export default function AnswerMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    // table: header row, separator row, body rows
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const header = cells(line)
      const rows: string[][] = []
      i += 2
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(cells(lines[i]))
        i++
      }
      blocks.push(
        <div key={blocks.length} className="w-full overflow-x-auto rounded-xl border border-[#ebedf1]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#f7f8fc]">
              <tr>
                {header.map((h, j) => (
                  <th key={j} className="px-3 py-2 font-semibold whitespace-nowrap text-[#20242d]">
                    {inline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={k} className="border-t border-[#f0f1f5]">
                  {header.map((_, j) => (
                    <td key={j} className="px-3 py-2 whitespace-nowrap text-[#4a5361]">
                      {inline(r[j] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    // heading
    const heading = /^#{1,4}\s+(.*)$/.exec(line)
    if (heading) {
      blocks.push(
        <p key={blocks.length} className="text-sm font-semibold text-[#20242d]">
          {inline(heading[1])}
        </p>,
      )
      i++
      continue
    }

    // list: "- ", "* " or "1. "
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line)
      const items: string[] = []
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''))
        i++
      }
      const ListTag = ordered ? 'ol' : 'ul'
      blocks.push(
        <ListTag key={blocks.length} className={`flex flex-col gap-1 pl-5 ${ordered ? 'list-decimal' : 'list-disc'}`}>
          {items.map((item, k) => (
            <li key={k}>{inline(item)}</li>
          ))}
        </ListTag>,
      )
      continue
    }

    // paragraph: consecutive plain lines
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^\s*([-*]|\d+\.)\s+/.test(lines[i]) && !/^#{1,4}\s/.test(lines[i])) {
      if (lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) break
      para.push(lines[i])
      i++
    }
    blocks.push(
      <p key={blocks.length} className="whitespace-pre-line">
        {inline(para.join('\n'))}
      </p>,
    )
  }

  return <div className="flex w-full flex-col gap-3 text-sm leading-[1.55] text-[#4a5361]">{blocks}</div>
}
