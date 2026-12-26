import Drawer from '@mui/material/Drawer'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import CloseIcon from '../../../icon/CloseIcon'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import type { GatewayEnvironment, PaymentGateway } from '../../../api/paymentGateway'
import { textFieldSx } from '../../global/inputStyles'
import { MIDTRANS_MODES } from './midtransModes'
import MidtransTutorial from './MidtransTutorial'

const inputSx = textFieldSx

function RequiredMark() {
  return <span className="text-[12px] font-semibold text-[#a72131]">*</span>
}

type MidtransFormValues = {
  merchantId: string
  clientKey: string
  serverKey: string
}

const emptyValues: MidtransFormValues = {
  merchantId: '',
  clientKey: '',
  serverKey: '',
}

export type { MidtransFormValues }

type ConnectMidtransDrawerProps = {
  open: boolean
  /** The mode these keys belong to */
  environment: GatewayEnvironment
  onClose: () => void
  onSubmit: (values: MidtransFormValues) => void
  isSubmitting?: boolean
  serverError?: string | null
  /** The saved keys of this mode; without them the form connects it */
  existingData?: Pick<PaymentGateway, 'merchant_id' | 'client_key'>
}

export default function ConnectMidtransDrawer({
  open,
  environment,
  onClose,
  onSubmit,
  isSubmitting = false,
  serverError,
  existingData,
}: ConnectMidtransDrawerProps) {
  const isEditMode = !!existingData
  const [isServerKeyVisible, setIsServerKeyVisible] = useState(false)
  const { control, handleSubmit, reset } = useForm<MidtransFormValues>({
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!open) return
    reset(existingData ? { merchantId: existingData.merchant_id, clientKey: existingData.client_key, serverKey: '' } : emptyValues)
  }, [open, existingData, reset])

  const handleClose = () => {
    reset(emptyValues)
    onClose()
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={handleClose}
      slotProps={{ paper: { sx: { width: '420px', maxWidth: '100vw' } } }}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex h-full w-full flex-col items-start bg-white"
      >
        <div className="flex w-full items-start justify-between border-b border-[#eceef0] px-5 py-[18px]">
          <p className="text-base leading-[1.4] font-semibold text-[#20242d]">
            {isEditMode ? 'Perbarui' : 'Hubungkan'} Midtrans {MIDTRANS_MODES[environment].label}
          </p>
          <button
            type="button"
            onClick={handleClose}
            className="flex size-[18px] shrink-0 items-center justify-center text-[#6a7789]"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="flex w-full flex-1 flex-col items-start gap-6 overflow-y-auto px-5 py-6">
          {serverError && (
            <div className="flex w-full items-start gap-2 rounded-xl border border-[#ffecf0] bg-[#fce9ea] px-3.5 py-3">
              <DynamicLucideIcon name="triangle-alert" size={16} className="mt-0.5 shrink-0 text-[#d1293d]" />
              <p className="text-xs text-[#d1293d]">{serverError}</p>
            </div>
          )}

          <div className="flex w-full flex-col items-start gap-4">
            <div className="flex w-full flex-col items-start gap-1">
              <p className="text-sm font-semibold text-[#20242d]">Access Key</p>
              <p className="text-xs text-[#8f99a7]">
                Masukkan credential {MIDTRANS_MODES[environment].label} dari Midtrans Merchant Administration Portal.
              </p>
            </div>

            <Controller
              control={control}
              name="merchantId"
              rules={{ required: 'Merchant ID wajib diisi' }}
              render={({ field, fieldState }) => (
                <div className="flex w-full flex-col gap-2">
                  <label className="flex items-center gap-1 text-sm font-medium text-[#20242d]">
                    Merchant ID
                    <RequiredMark />
                  </label>
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="Masukkan Merchant ID"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message ?? 'Merchant ID dapat ditemukan di halaman Access Keys Midtrans'}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <DynamicLucideIcon name="store" size={18} className="text-[#8f99a7]" />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={inputSx}
                  />
                </div>
              )}
            />

            <Controller
              control={control}
              name="clientKey"
              rules={{ required: 'Client Key wajib diisi' }}
              render={({ field, fieldState }) => (
                <div className="flex w-full flex-col gap-2">
                  <label className="flex items-center gap-1 text-sm font-medium text-[#20242d]">
                    Client Key
                    <RequiredMark />
                  </label>
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="Masukkan Client Key"
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message ?? 'Digunakan untuk kebutuhan integrasi sisi client'}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <DynamicLucideIcon name="shield" size={18} className="text-[#8f99a7]" />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={inputSx}
                  />
                </div>
              )}
            />

            <Controller
              control={control}
              name="serverKey"
              rules={{ required: 'Server Key wajib diisi' }}
              render={({ field, fieldState }) => (
                <div className="flex w-full flex-col gap-2">
                  <label className="flex items-center gap-1 text-sm font-medium text-[#20242d]">
                    Server Key
                    <RequiredMark />
                  </label>
                  <TextField
                    {...field}
                    fullWidth
                    type={isServerKeyVisible ? 'text' : 'password'}
                    placeholder="Masukkan Server Key"
                    error={!!fieldState.error}
                    helperText={
                      fieldState.error?.message ??
                      'Server Key bersifat rahasia. Jangan bagikan credential ini kepada orang lain'
                    }
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <DynamicLucideIcon name="shield" size={18} className="text-[#8f99a7]" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setIsServerKeyVisible((prev) => !prev)}
                              edge="end"
                              size="small"
                            >
                              <DynamicLucideIcon
                                name={isServerKeyVisible ? 'eye' : 'eye-off'}
                                size={18}
                                className="text-[#8f99a7]"
                              />
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={inputSx}
                  />
                </div>
              )}
            />
          </div>

          <div className="h-px w-full bg-[#e7e9ed]" />

          <MidtransTutorial environment={environment} />
        </div>

        <div className="flex w-full items-start gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="h-9 flex-1 rounded-lg border border-[#4e5bd6] text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-9 flex-1 rounded-lg bg-[#4e5bd6] text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:opacity-70"
          >
            {isSubmitting
              ? isEditMode
                ? 'Menyimpan...'
                : 'Menghubungkan...'
              : isEditMode
                ? 'Simpan Perubahan'
                : 'Hubungkan'}
          </button>
        </div>
      </form>
    </Drawer>
  )
}
