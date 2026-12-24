import Switch from '@mui/material/Switch'
import { Controller, useWatch, type Control } from 'react-hook-form'
import type { PromoFormValues } from '../../../pages/data-master/event-promo/types'
import { FormField, SectionCard } from './PromoFormParts'

type PromoPeriodSectionProps = {
  control: Control<PromoFormValues>
  originalStartDate?: string
}

/** Start and end date, with an optional time window that applies every day */
export default function PromoPeriodSection({ control, originalStartDate }: PromoPeriodSectionProps) {
  const minStartDate = new Date().toLocaleDateString('en-CA')
  const [useTime, startDate] = useWatch({ control, name: ['useTime', 'startDate'] })

  // The end date can never be earlier than the start date (or, until a start date is set, the earliest allowed start)
  const minEndDate = startDate || minStartDate

  return (
    <SectionCard title="Periode Promo">
      <div className="flex w-full flex-col items-start gap-4 sm:flex-row">
        <FormField
          control={control}
          name="startDate"
          label="Tanggal Mulai"
          type="date"
          placeholder="DD/MM/YYYY"
          min={minStartDate}
          required
          rules={{
            required: 'Tanggal mulai wajib diisi',
            // A promo that already started keeps its original start date as long as it isn't changed
            validate: (value) =>
              value >= minStartDate || value === originalStartDate || 'Tanggal mulai tidak boleh sebelum hari ini',
            // Re-check the end date whenever the start date changes
            deps: ['endDate'],
          }}
        />
        <FormField
          control={control}
          name="endDate"
          label="Tanggal Berakhir"
          type="date"
          placeholder="DD/MM/YYYY"
          min={minEndDate}
          required
          rules={{
            required: 'Tanggal berakhir wajib diisi',
            validate: (value, formValues) =>
              value >= (formValues.startDate || minStartDate) ||
              (formValues.startDate
                ? 'Tanggal berakhir tidak boleh sebelum tanggal mulai'
                : 'Tanggal berakhir tidak boleh sebelum hari ini'),
          }}
        />
      </div>

      <div className="flex w-full items-center gap-2">
        <Controller
          control={control}
          name="useTime"
          render={({ field }) => (
            <Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
          )}
        />
        <p className="text-sm leading-[normal] font-medium whitespace-nowrap text-[#20242d]">Atur Jam Promo</p>
      </div>

      {useTime && (
        <div className="flex w-full items-start gap-4">
          <FormField
            control={control}
            name="startTime"
            label="Jam Mulai"
            type="time"
            placeholder="00:00"
            required
            rules={{ validate: (value) => !!value || 'Jam mulai wajib diisi' }}
          />
          <FormField
            control={control}
            name="endTime"
            label="Jam Berakhir"
            type="time"
            placeholder="00:00"
            required
            rules={{
              validate: (value, formValues) => {
                if (!value) return 'Jam berakhir wajib diisi'
                if (formValues.startDate === formValues.endDate && formValues.startTime && value <= formValues.startTime) {
                  return 'Jam berakhir harus setelah jam mulai'
                }
                return true
              },
            }}
          />
        </div>
      )}
    </SectionCard>
  )
}
