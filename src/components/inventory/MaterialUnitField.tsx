import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Controller, useFormContext } from 'react-hook-form'
import { useUnits } from '../../api/unit'
import { isSameUnitKind } from '../../utils/unit'
import { FormField } from '../global/FormSection'
import { fieldSx } from './fieldStyles'
import type { MaterialUsageValues } from './materialUsage'

/** The unit a material is counted in. Belongs in a form with ProductUsageFields */
export function MaterialUnitField({ isLocked = false }: { isLocked?: boolean }) {
  const { units } = useUnits()
  const { control, setValue, getValues } = useFormContext<MaterialUsageValues>()

  const handleUnitChange = (nextUnitId: string) => {
    setValue('unitId', nextUnitId, { shouldValidate: true })
    // Portions keep their unit only if it can still be converted
    const nextUnit = units.find((unit) => unit.id === nextUnitId)
    getValues('products').forEach((line, i) => {
      const lineUnit = units.find((unit) => unit.id === line.unitId)
      if (nextUnit && (!lineUnit || !isSameUnitKind(lineUnit, nextUnit))) {
        setValue(`products.${i}.unitId`, nextUnitId, { shouldValidate: true })
      }
    })
  }

  return (
    <Controller
      control={control}
      name="unitId"
      rules={{ required: 'Satuan wajib diisi' }}
      render={({ field, fieldState }) => (
        <FormField label="Satuan" required className="flex-1" helperText={isLocked ? 'Tidak bisa diubah setelah dibuat' : undefined}>
          <TextField
            select
            // The saved unit is not among the options until the list has loaded
            value={units.length > 0 ? field.value : ''}
            onChange={(e) => handleUnitChange(e.target.value)}
            onBlur={field.onBlur}
            disabled={isLocked}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            sx={fieldSx}
            slotProps={{ htmlInput: { 'aria-label': 'Satuan' } }}
          >
            {units.map((unit) => (
              <MenuItem key={unit.id} value={unit.id} sx={{ fontSize: '14px' }}>
                {unit.value_param}
              </MenuItem>
            ))}
          </TextField>
        </FormField>
      )}
    />
  )
}
