import { useApproveReturn, useRequestReturnChange, type PublicReturn } from '../../api/returnDocument'
import { ApprovalForm } from '../document/ApprovalForm'

/** Agree to a return, or say what should be different */
export function AnswerForm({ row }: { row: PublicReturn }) {
  return (
    <ApprovalForm
      approve={useApproveReturn(row)}
      change={useRequestReturnChange(row)}
      needsAccount={row.needs_account}
      accountLabel="Rekening untuk uang kembali"
      notePlaceholder="Contoh: yang 40 botol tetap saya tunggu"
    />
  )
}
