import CopyButton from './CopyButton'

/** A key that was just made, shown once to be copied */
export default function NewKeyPanel({ value, warning }: { value: string; warning: string }) {
  return (
    <div className="flex w-full flex-col gap-3 p-4 sm:px-7 sm:py-5">
      <div className="flex w-full flex-col items-start gap-3 rounded-xl bg-[#f7f8fc] p-3">
        <code className="w-full text-sm leading-[1.6] break-all text-[#20242d]">{value}</code>
        <CopyButton value={value} label="key" />
      </div>
      <p className="text-xs leading-[1.5] text-[#a65e00]">{warning}</p>
    </div>
  )
}
