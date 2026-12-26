import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { useCreateApiKey, type ApiAccessLevel, type ApiModule } from '../../../api/apiKeys'
import { getApiErrorMessage } from '../../../lib/apiError'
import DialogPanel from '../../global/DialogPanel'
import FieldLabel from '../../global/FieldLabel'
import { FormErrorMessage } from '../../global/FormDrawer'
import { dialogInputSx } from '../../global/inputStyles'
import NewKeyPanel from '../../global/NewKeyPanel'
import BranchAccessPicker from './BranchAccessPicker'
import ModuleAccessPicker from '../../global/ModuleAccessPicker'
import SegmentedChoice from '../../global/SegmentedChoice'

const NAME_MAX_LENGTH = 60
const FORM_ID = 'create-api-key'

type KeyKind = 'test' | 'live'

const KIND_OPTIONS: { value: KeyKind; label: string }[] = [
  { value: 'test', label: 'Uji coba' },
  { value: 'live', label: 'Data asli' },
]

const KIND_HINTS: Record<KeyKind, string> = {
  test: 'Membuka salinan sebagian usahamu, paling banyak 20 produk. Harga modal, karyawan, dan transaksinya data contoh. Pembayarannya simulasi.',
  live: 'Membuka data usahamu yang sebenarnya. Berikan kalau aplikasinya sudah siap dipakai.',
}

const EXPIRY_OPTIONS = [
  { value: '30', label: '30 hari' },
  { value: '90', label: '90 hari' },
  { value: '365', label: '1 tahun' },
  { value: 'never', label: 'Selamanya' },
]

const buttonSx = {
  height: '36px',
  px: '16px',
  bgcolor: '#4e5bd6',
  color: '#fdfeff',
  textTransform: 'none',
  borderRadius: '12px',
  fontWeight: 600,
  '&:hover': { bgcolor: '#3f4bc0' },
}

/** Mount it when it opens, so a finished key is never still there the next time */
export default function CreateApiKeyDialog({ modules, onClose }: { modules: ApiModule[]; onClose: () => void }) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState<KeyKind>('test')
  const [access, setAccess] = useState<Record<string, ApiAccessLevel>>({})
  const [branchIds, setBranchIds] = useState<string[] | null>(null)
  const [expiry, setExpiry] = useState('365')
  const create = useCreateApiKey()
  const key = create.data?.key

  const isTest = kind === 'test'
  const isComplete = name.trim() !== '' && Object.keys(access).length > 0 && (isTest || branchIds?.length !== 0)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!isComplete) return
    create.mutate({
      name: name.trim(),
      modules: access,
      branch_ids: isTest ? null : branchIds,
      expires_in_days: expiry === 'never' ? null : Number(expiry),
      test: isTest,
    })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      // the key cannot be shown again, so a stray tap outside must not close it
      isStatic={Boolean(key)}
      width={560}
      title={key ? 'Key Berhasil Dibuat' : 'Buat x-api-key'}
      subtitle={key ? 'Salin sekarang. Key ini tidak bisa ditampilkan lagi.' : 'Satu key untuk satu aplikasi, supaya mudah dicabut.'}
      footer={
        key ? (
          <Button variant="contained" disableElevation onClick={onClose} sx={buttonSx}>
            Sudah Disalin
          </Button>
        ) : (
          <Button type="submit" form={FORM_ID} variant="contained" disableElevation disabled={!isComplete || create.isPending} sx={buttonSx}>
            {create.isPending ? 'Membuat...' : 'Buat Key'}
          </Button>
        )
      }
    >
      {key ? (
        <NewKeyPanel
          value={key}
          warning="Berikan hanya ke developer aplikasinya, dan simpan di server, bukan di kode website atau aplikasi HP. Kalau tersebar, cabut lalu buat yang baru."
        />
      ) : (
        <form id={FORM_ID} className="flex w-full flex-col gap-5 p-4 sm:px-7 sm:py-5" onSubmit={handleSubmit}>
          <FormErrorMessage message={create.isError ? getApiErrorMessage(create.error, 'Key gagal dibuat. Silakan coba lagi.') : null} />
          <div className="flex flex-col gap-2">
            <FieldLabel required>Nama Aplikasi</FieldLabel>
            <TextField
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Toko Online"
              sx={dialogInputSx}
              fullWidth
              autoComplete="off"
              slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH, 'aria-label': 'Nama Aplikasi' } }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel required hint={KIND_HINTS[kind]}>
              Jenis Key
            </FieldLabel>
            <SegmentedChoice label="Jenis key" options={KIND_OPTIONS} value={kind} onChange={setKind} />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel required hint="Buka seperlunya saja. Yang tidak dibuka tidak bisa dibaca aplikasi itu.">
              Data yang Dibuka
            </FieldLabel>
            <ModuleAccessPicker modules={modules} value={access} onChange={setAccess} />
          </div>
          {!isTest && (
            <div className="flex flex-col gap-2">
              <FieldLabel required>Cabang</FieldLabel>
              <BranchAccessPicker value={branchIds} onChange={setBranchIds} />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <FieldLabel required>Masa Berlaku</FieldLabel>
            <SegmentedChoice label="Masa berlaku" options={EXPIRY_OPTIONS} value={expiry} onChange={setExpiry} />
          </div>
        </form>
      )}
    </DialogPanel>
  )
}
