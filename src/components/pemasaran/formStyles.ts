/** Outlined text field look shared by the Pemasaran dialogs and drawers */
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
  '& .MuiOutlinedInput-multiline': { padding: '12px' },
  '& .MuiOutlinedInput-inputMultiline': { padding: 0 },
  '& .MuiOutlinedInput-input::placeholder': { color: '#8f99a7', opacity: 1 },
  '& .MuiFormHelperText-root': { mx: 0 },
}
