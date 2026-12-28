import { clearAuthTokens } from '../lib/authToken'
import { useBranchStore } from '../store/branchStore'

/** Signs out on this device. The full page load drops every cached answer, so the next account never sees them. */
export function useLogout(loginPath = '/login') {
  const setBranchId = useBranchStore((state) => state.setBranchId)

  return () => {
    clearAuthTokens()
    setBranchId(null)
    window.location.href = loginPath
  }
}
