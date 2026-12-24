type DialogActionsProps = {
  /** id of the <form> the main button submits */
  formId: string
  submitLabel: string
  pendingLabel: string
  isPending: boolean
  isDisabled?: boolean
  /** Red main button, for a step that takes something back */
  isDanger?: boolean
  onCancel: () => void
}

/** "Batal" and the submit button, for the footer of a <DialogPanel> with a form */
export default function DialogActions({
  formId,
  submitLabel,
  pendingLabel,
  isPending,
  isDisabled = false,
  isDanger = false,
  onCancel,
}: DialogActionsProps) {
  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        className="h-9 rounded-xl border border-[#d9dce3] bg-white px-4 text-sm font-semibold text-[#4d5057] hover:bg-[#f7f8fc]"
      >
        Batal
      </button>
      <button
        type="submit"
        form={formId}
        disabled={isPending || isDisabled}
        className={`h-9 rounded-xl px-4 text-sm font-semibold whitespace-nowrap text-[#fdfeff] disabled:cursor-not-allowed disabled:opacity-60 ${
          isDanger ? 'bg-[#d1293d] hover:bg-[#b5222f]' : 'bg-[#4e5bd6] hover:bg-[#3f4bc0]'
        }`}
      >
        {isPending ? pendingLabel : submitLabel}
      </button>
    </>
  )
}
