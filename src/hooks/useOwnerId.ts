import { useAuthStore } from '../store/authStore'

const OWNER_ROLE = 'Owner'

/**
 * The business owner the logged-in user belongs to, resolved the same way as the backend:
 * an owner uses their own id, everyone else (HRD, kasir, ...) their header_id. null while logged out.
 *
 * Needed to filter GET /flex-params, which does not limit its results to the requester's owner.
 */
export function useOwnerId(): string | null {
  const user = useAuthStore((state) => state.user)
  if (!user) return null
  return user.role === OWNER_ROLE ? user.id : (user.header_id ?? null)
}
