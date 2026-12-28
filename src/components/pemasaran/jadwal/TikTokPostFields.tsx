import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import type { TikTokCreator } from '../../../pages/pemasaran/types'
import { dialogInputSx } from '../../global/inputStyles'
import { PRIVACY_LABELS, type TikTokFormValues } from './tiktokForm'

type TikTokPostFieldsProps = {
  creator: TikTokCreator
  values: TikTokFormValues
  onChange: (changes: Partial<TikTokFormValues>) => void
}

const MUSIC_URL = 'https://www.tiktok.com/legal/page/global/music-usage-confirmation/en'
const BRANDED_URL = 'https://www.tiktok.com/legal/page/global/bc-policy/en'
const labelSx = { m: 0, gap: '8px', '& .MuiFormControlLabel-label': { fontSize: '14px', color: '#20242d' } }
const linkClass = 'text-[#4e5bd6] underline'

function Check({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return (
    <FormControlLabel
      sx={labelSx}
      label={label}
      control={<Checkbox size="small" sx={{ p: 0 }} checked={checked && !disabled} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />}
    />
  )
}

/** The choices TikTok requires on every post, with the wording of its content sharing guidelines */
export default function TikTokPostFields({ creator, values, onChange }: TikTokPostFieldsProps) {
  const { own_brand, branded_content, is_promotion } = values
  return (
    <>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
        Caption
        <TextField
          value={values.title}
          onChange={(event) => onChange({ title: event.target.value })}
          multiline
          minRows={2}
          maxRows={5}
          sx={{ ...dialogInputSx, '& .MuiOutlinedInput-root': { height: 'auto', p: 0, borderRadius: '8px' } }}
          slotProps={{ htmlInput: { maxLength: 2200 } }}
        />
      </label>

      <TextField
        select
        label="Siapa yang bisa melihat"
        value={values.privacy_level}
        onChange={(event) => onChange({ privacy_level: event.target.value as TikTokFormValues['privacy_level'] })}
        fullWidth
        size="small"
      >
        {creator.privacy_options.map((option) => (
          <MenuItem key={option} value={option} disabled={option === 'SELF_ONLY' && is_promotion && branded_content}>
            {PRIVACY_LABELS[option]}
          </MenuItem>
        ))}
      </TextField>

      <fieldset className="flex flex-col gap-2">
        <legend className="pb-2 text-sm font-medium text-[#20242d]">Izinkan orang lain</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Check label="Komentar" checked={values.allow_comment} disabled={creator.comment_disabled} onChange={(allow_comment) => onChange({ allow_comment })} />
          <Check label="Duet" checked={values.allow_duet} disabled={creator.duet_disabled} onChange={(allow_duet) => onChange({ allow_duet })} />
          <Check label="Stitch" checked={values.allow_stitch} disabled={creator.stitch_disabled} onChange={(allow_stitch) => onChange({ allow_stitch })} />
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <FormControlLabel
          sx={labelSx}
          label="Konten ini mempromosikan merek, produk, atau jasa"
          control={<Switch size="small" checked={is_promotion} onChange={(event) => onChange({ is_promotion: event.target.checked })} />}
        />
        {is_promotion && (
          <div className="flex flex-col gap-2 pl-1">
            <Check label="Usaha sendiri" checked={own_brand} onChange={(checked) => onChange({ own_brand: checked })} />
            <Check
              label="Kerja sama berbayar dengan pihak lain"
              checked={branded_content}
              disabled={values.privacy_level === 'SELF_ONLY'}
              onChange={(checked) => onChange({ branded_content: checked })}
            />
            {values.privacy_level === 'SELF_ONLY' && <p className="text-xs text-[#6a7789]">Konten kerja sama berbayar tidak bisa diposting sebagai Hanya saya.</p>}
            {(own_brand || branded_content) && (
              <p className="text-xs text-[#6a7789]">
                Videomu akan diberi label {branded_content ? '"Kemitraan berbayar" (Paid partnership)' : '"Konten promosi" (Promotional content)'}.
              </p>
            )}
          </div>
        )}
      </div>

      <Check label="Dibuat dengan AI (TikTok menampilkan labelnya)" checked={values.ai_generated} onChange={(ai_generated) => onChange({ ai_generated })} />

      <p className="text-xs leading-[1.6] text-[#6a7789]">
        Dengan memposting, kamu menyetujui{' '}
        {is_promotion && branded_content && (
          <>
            <a href={BRANDED_URL} target="_blank" rel="noreferrer" className={linkClass}>
              Kebijakan Konten Bermerek
            </a>{' '}
            dan{' '}
          </>
        )}
        <a href={MUSIC_URL} target="_blank" rel="noreferrer" className={linkClass}>
          Konfirmasi Penggunaan Musik
        </a>{' '}
        TikTok. Video bisa perlu beberapa menit sampai muncul di profilmu.
      </p>
    </>
  )
}
