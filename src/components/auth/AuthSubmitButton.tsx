import Button from '@mui/material/Button'

type AuthSubmitButtonProps = {
  label: string
  isPending: boolean
}

/** The one main button under a login, register, or forgot-password form */
export default function AuthSubmitButton({ label, isPending }: AuthSubmitButtonProps) {
  return (
    <Button
      type="submit"
      variant="contained"
      fullWidth
      disableElevation
      disabled={isPending}
      sx={{
        bgcolor: '#4e5bd6',
        color: '#fdfeff',
        textTransform: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 600,
        py: 1,
        mt: 0.5,
        '&:hover': { bgcolor: '#3f4bc0' },
        '&.Mui-disabled': { bgcolor: '#4e5bd6', color: '#fdfeff', opacity: 0.7 },
      }}
    >
      {isPending ? 'Memproses...' : label}
    </Button>
  )
}
