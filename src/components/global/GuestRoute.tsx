import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getAccessToken } from '../../lib/authToken'
import { pageAfterLogin } from '../../lib/loginReturn'

// Kalau user sudah login, redirect ke halaman tujuannya (jangan tampilkan login/register)
export default function GuestRoute() {
  const { search } = useLocation()
  const token = getAccessToken()
  if (token) {
    return <Navigate to={pageAfterLogin(search)} replace />
  }
  return <Outlet />
}
