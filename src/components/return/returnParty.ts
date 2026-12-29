import type { QueryKey } from '@tanstack/react-query'
import type { ApprovalApi } from '../../api/returnApproval'
import type { ReturnDocument } from '../../api/returnOrder'

/** Who has to agree, and where the document is sent */
export type ReturnParty = { role: 'Customer' | 'Supplier'; name: string; contact: string; phone: string }

/** What is different between the approval by a customer and by a supplier */
export type ReturnApprovalContext<T extends ReturnDocument> = {
  api: ApprovalApi<T>
  party: ReturnParty
  /** Before the most that can be returned */
  restLabel: (order: T) => string
  hasDecimals?: boolean
  /** What a step of the return changes, so it loads again */
  changes: QueryKey[]
}

/** The money goes to the customer, so their account belongs to the approval. A supplier pays the business instead */
export const needsAccount = ({ resolution }: Pick<ReturnDocument, 'resolution'>, { role }: Pick<ReturnParty, 'role'>) => role === 'Customer' && resolution === 'refund'
