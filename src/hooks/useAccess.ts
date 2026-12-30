import { useProfile } from '../api/auth'

/** What the logged-in user may open, as decided by the backend. `menus` null = everything (Owner). */
export function useAccess() {
  const { data, isPending } = useProfile()
  const profile = data?.data
  return {
    isLoading: isPending,
    isOwner: profile?.role === 'Owner',
    isBuyer: profile?.type_user === 'pembeli',
    menus: profile?.menus ?? null,
  }
}
