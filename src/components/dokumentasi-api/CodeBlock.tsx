import CopyButton from '../global/CopyButton'

export default function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#ebedf1]">
      <div className="flex items-center justify-between gap-3 border-b border-[#ebedf1] bg-white py-2 pr-2 pl-4">
        <p className="text-xs font-medium text-[#6a7789]">{title}</p>
        <CopyButton value={code} label={title} />
      </div>
      <pre className="overflow-x-auto bg-[#f7f8fc] p-4 text-xs leading-[1.7] text-[#20242d]">
        <code>{code}</code>
      </pre>
    </div>
  )
}
