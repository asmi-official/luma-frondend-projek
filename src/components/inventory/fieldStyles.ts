import { textFieldSx } from '../global/inputStyles'

export const fieldSx = {
  ...textFieldSx,
  // A filled-in branch that cannot be changed must not look like a placeholder
  '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: '#6a7789' },
  '& .MuiOutlinedInput-root.Mui-disabled': { backgroundColor: '#f6f7f8' },
  '& .MuiOutlinedInput-input': { padding: '12px', lineHeight: 1.4, height: 'auto' },
  '& .MuiFormHelperText-root': { mx: 0 },
}

// Autocomplete adds its own root padding; the input itself keeps the look of the other fields
export const searchableSx = {
  ...fieldSx,
  '& .MuiOutlinedInput-root': { ...textFieldSx['& .MuiOutlinedInput-root'], padding: '0 9px 0 0' },
  '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: '12px' },
}
