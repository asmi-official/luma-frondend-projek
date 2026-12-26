import type { ApiModule } from '../../../api/apiKeys'
import type { McpAccess } from '../../../api/mcpConnections'
import FieldLabel from '../../global/FieldLabel'
import ModuleAccessPicker from '../../global/ModuleAccessPicker'

type McpAccessFieldProps = {
  modules: ApiModule[]
  value: McpAccess
  onChange: (value: McpAccess) => void
}

/** What the AI may change; the parts nobody can change through an API are left out */
export default function McpAccessField({ modules, value, onChange }: McpAccessFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel hint="Semua data bisa dibaca. Pilih Baca & ubah untuk data yang boleh ditambah, diubah, atau dihapus AI ini.">
        Izin AI
      </FieldLabel>
      <ModuleAccessPicker modules={modules.filter(({ writable }) => writable)} value={value} onChange={onChange} isAlwaysReadable />
      {value.marketing === 'write' && (
        <p className="rounded-lg bg-[#fff4e8] px-3 py-2 text-xs leading-[1.5] text-[#8a5a3a]">
          Dengan izin Pemasaran, AI bisa membuat konten dan menjadwalkannya ke akun sosial mediamu. Konten itu tayang sendiri sesuai jadwalnya.
        </p>
      )}
    </div>
  )
}
