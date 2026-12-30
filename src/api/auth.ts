import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { api } from '../lib/axios'
import { getAccessToken } from '../lib/authToken'
import { useAuthStore } from '../store/authStore'

/** Role of someone who only orders in the online shop: no business, no menus */
export const BUYER_ROLE = 'Pembeli'

/** pembeli = only orders in the online shop */
export type UserType = 'owner' | 'pengelola_cabang' | 'karyawan' | 'pembeli'

export type RegisterPayload = {
  /** A buyer signs in with the email, so the API makes one up */
  username?: string
  full_name: string
  email: string
  phone: string
  password: string
  role: string
  company_name?: string
  address?: string
  agree: boolean
}

export type RegisterResponse = {
  status: string
  message: string
  data: {
    access_token: string
    refresh_token: string
    user: {
      id: string
      username: string
      email: string
      full_name: string
      role: string
      type_user: UserType
    }
  }
}

// Registering or signing in twice is worse than waiting, so a busy server gets more time than the default
const AUTH_TIMEOUT_MS = 30000

export async function registerUser(payload: RegisterPayload) {
  const { data } = await api.post<RegisterResponse>('/users/register', payload, { timeout: AUTH_TIMEOUT_MS })
  return data
}

export type LoginPayload = {
  email: string
  password: string
}

export type LoginResponse = {
  status: string
  message: string
  data: {
    access_token: string
    refresh_token: string
    user: {
      id: string
      username: string
      email: string
      full_name: string
      role: string
      type_user: UserType
    }
  }
}

export async function loginUser(payload: LoginPayload) {
  const { data } = await api.post<LoginResponse>('/users/login', payload, { timeout: AUTH_TIMEOUT_MS })
  return data
}

export type ProfileResponse = {
  status: string
  message: string
  data: {
    id: string
    username: string
    email: string
    phone: string
    role: string
    type_user: UserType
    full_name: string
    photo_id: string | null
    photo_url: string | null
    agree: boolean
    company_id: string | null
    header_id: string | null
    /** Menus this user's role may open; null = all (Owner) */
    menus: string[] | null
    created_at: string
    updated_at: string
    deleted_at: string | null
  }
}

export async function getProfile() {
  const { data } = await api.get<ProfileResponse>('/users/profile')
  return data
}

export function useProfile() {
  const setUser = useAuthStore((state) => state.setUser)

  const query = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
    enabled: !!getAccessToken(),
  })

  useEffect(() => {
    if (!query.data) return
    const { created_at: _created_at, updated_at: _updated_at, deleted_at: _deleted_at, ...user } = query.data.data
    setUser(user)
  }, [query.data, setUser])

  return query
}

export type UpdateProfilePayload = {
  full_name: string
  phone: string
  photo: File | null
}

export async function updateProfile(payload: UpdateProfilePayload) {
  const formData = new FormData()
  formData.append('full_name', payload.full_name)
  formData.append('phone', payload.phone)
  if (payload.photo) formData.append('photo', payload.photo)

  // A photo from a phone can take longer than the default timeout on a slow connection
  await api.put('/users/profile', formData, { timeout: 60000 })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  })
}
