/** Under a choice about Sales Orders that is switched off, so the user knows why */
export default function SalesOrderOnlyNote({ choice }: { choice: string }) {
  return <p className="mt-2 text-xs leading-[1.4] text-[#6a7789]">{choice} hanya untuk jenis usaha Supply Chain atau Keduanya.</p>
}
