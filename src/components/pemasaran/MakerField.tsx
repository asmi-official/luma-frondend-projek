import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useContentMakers } from '../../api/contentMakers'
import type { ContentMediaType } from '../../pages/pemasaran/types'
import FieldLabel from '../global/FieldLabel'
import { dialogInputSx } from '../global/inputStyles'
import MenuLink from '../global/MenuLink'
import { AGENT_COMMAND, type MakerChoice } from './maker'

type MakerFieldProps = {
  value: MakerChoice
  onChange: (value: MakerChoice) => void
  mediaType: ContentMediaType
}

/** "Dibuat oleh": Luma's AI, an AI the Owner connected through Luma MCP, or by hand */
export default function MakerField({ value, onChange, mediaType }: MakerFieldProps) {
  const makers = useContentMakers().data ?? []
  const isVideo = mediaType === 'video'
  // the AI may have been disconnected since the schedule was saved
  const maker = makers.find(({ id }) => id === value)
  const shown = isVideo || (value !== 'manual' && !maker) ? 'luma' : value

  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel required>Dibuat Oleh</FieldLabel>
      <TextField
        select
        value={shown}
        disabled={isVideo}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{ select: { SelectDisplayProps: { 'aria-label': 'Dibuat Oleh' } } }}
        sx={dialogInputSx}
        fullWidth
      >
        <MenuItem value="luma">AI Luma</MenuItem>
        {makers.map(({ id, name }) => (
          <MenuItem key={id} value={id}>
            Luma MCP: {name}
          </MenuItem>
        ))}
        {makers.length === 0 && (
          <MenuItem value="mcp" disabled>
            Luma MCP (belum ada AI yang siap)
          </MenuItem>
        )}
        <MenuItem value="manual">Manual, pakai AI mana saja</MenuItem>
      </TextField>
      <p className="text-xs leading-[1.5] text-[#8f99a7]">
        {isVideo && 'Video hanya bisa dibuat AI Luma.'}
        {!isVideo && shown === 'luma' && (makers.length > 0 ? 'Gambar dan caption dibuat Luma dengan akun di AI Connect.' : <>Mau pakai Claude atau ChatGPT-mu sendiri? Sambungkan di <MenuLink menu="Luma MCP" />, lalu izinkan mengubah Pemasaran.</>)}
        {shown === 'manual' && 'Salin brief dari Luma ke AI mana saja, termasuk yang gratis, lalu unggah gambarnya. Kalau sampai sejam sebelum tayang belum diunggah, AI Luma yang membuatnya.'}
        {!isVideo && maker?.has_callback && `Luma memanggil ${maker.name} saat kontennya perlu dibuat. Kalau tidak ada hasil, AI Luma yang membuatnya.`}
        {!isVideo && maker && !maker.has_callback && `Buka chat ${maker.name}, lalu ketik ${AGENT_COMMAND}. Kalau belum dikerjakan menjelang jam tayang, AI Luma yang membuatnya.`}
      </p>
    </div>
  )
}
