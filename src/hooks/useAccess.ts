import { useProfile } from '../api/auth'

/** What the logged-in user may open, as decided by the backend. `menus` null = everything (Owner). */
export function useAccess() {
  const { data, isPending } = useProfile()
  const profile = data?.data
  return {
    isLoading: isPending,
    isOwner: profile?.role === 'Owner',
    menus: profile?.menus ?? null,
  }
}
