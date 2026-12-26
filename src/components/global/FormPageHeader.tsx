import Button from '@mui/material/Button'

type FormPageHeaderProps = {
  title: string
  description: string
  /** Label of the submit button; it submits the surrounding <form> */
  submitLabel: string
  isSubmitting: boolean
  /** Blocks submitting for another reason, e.g. while the record is still loading */
  isDisabled?: boolean
  onCancel: () => void
}

/** Title, Batal and Simpan of a create/update page. On phones the buttons get their own row, sharing the full width. */
export default function FormPageHeader({
  title,
  description,
  submitLabel,
  isSubmitting,
  isDisabled = false,
  onCancel,
}: FormPageHeaderProps) {
  return (
    <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-xl leading-[1.2] font-semibold text-[#20242d] sm:text-2xl">{title}</h1>
        <p className="text-xs leading-[1.4] text-[#6a7789] sm:text-sm">{description}</p>
      </div>

      <div className="flex shrink-0 items-center gap-3 [&>*]:flex-1 sm:[&>*]:flex-none">
        <Button
          type="button"
          variant="outlined"
          onClick={onCancel}
          sx={{
            height: '40px',
            textTransform: 'none',
            borderRadius: '8px',
            borderColor: '#4e5bd6',
            color: '#4e5bd6',
            fontWeight: 600,
            '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
          }}
        >
          Batal
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={isSubmitting || isDisabled}
          sx={{
            height: '40px',
            bgcolor: '#4e5bd6',
            color: '#fdfeff',
            textTransform: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            boxShadow: 'none',
            '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
          }}
        >
          {isSubmitting ? 'Menyimpan...' : submitLabel}
        </Button>
      </div>
    </div>
  )
}
