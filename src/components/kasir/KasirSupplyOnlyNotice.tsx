import { Factory } from 'lucide-react'
import EmptyState from '../global/EmptyState'

/** Takes the catalog's place in a branch that only supplies other businesses; the server refuses its sales too */
export default function KasirSupplyOnlyNotice() {
  return (
    <EmptyState
      icon={<Factory size={24} />}
      title="Cabang ini tidak berjualan di Kasir"
      description="Jenis usahanya Supply Chain. Kalau juga melayani pembeli langsung, ubah menjadi Keduanya di menu Cabang."
    />
  )
}
