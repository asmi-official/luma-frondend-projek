/**
 * Luma's outlined text field look (MUI TextField `sx`): 12px corners, light grey border, blue when focused.
 * Labels are rendered outside the field (e.g. with <FormField />), so MUI's own label is hidden.
 */
export const textFieldSx = {
  '& .MuiInputLabel-root': { display: 'none' },
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    fontSize: '14px',
    color: '#20242d',
    backgroundColor: '#ffffff',
    '& fieldset': { borderColor: '#e9e9ea' },
    '&:hover fieldset': { borderColor: '#c7c9ce' },
    '&.Mui-focused fieldset': { borderColor: '#4e5bd6' },
    '&.Mui-disabled fieldset': { borderColor: '#e5e8eb' },
  },
  '& .MuiOutlinedInput-input::placeholder': { color: '#8f99a7', opacity: 1 },
}

/** The same look with roomier padding, for the fields of form drawers and dialogs */
export const dialogInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    fontSize: '14px',
    color: '#20242d',
    backgroundColor: '#ffffff',
    '& fieldset': { borderColor: '#e9e9ea' },
    '&:hover fieldset': { borderColor: '#c7c9ce' },
    '&.Mui-focused fieldset': { borderColor: '#4e5bd6' },
  },
  '& .MuiOutlinedInput-input': { padding: '12px', lineHeight: 1.4, height: 'auto' },
  '& .MuiInputBase-multiline': { padding: '12px' },
  '& .MuiInputBase-multiline .MuiOutlinedInput-input': { padding: 0 },
  '& .MuiOutlinedInput-input::placeholder': { color: '#8f99a7', opacity: 1 },
  '& .MuiFormHelperText-root': { mx: 0 },
}

/** Shows typed text in capitals. Only the look: changing the value while typing breaks Android keyboards, so the API stores the capitals */
export const uppercaseInputSx = {
  '& .MuiInputBase-input': { textTransform: 'uppercase', '&::placeholder': { textTransform: 'none' } },
} as const
