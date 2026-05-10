import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { emptyProfile, normalizeProfile } from '@/domain/profile/profile.factory'
import { getProfileCompletion, getProfileFullName } from '@/domain/profile/profile.selectors'
import { createProfile, fetchPublicProfile, hasAuthToken, login, logout, register, updateProfile } from '@/lib/api'
import type { LoginRequest, ProfileRequest, RegisterRequest } from '@/types/api'

export function useProfileWorkspace() {
  const [profile, setProfile] = useState<ProfileRequest | null>(null)
  const [editProfile, setEditProfile] = useState<ProfileRequest>(emptyProfile)
  const [isOwner, setIsOwner] = useState(hasAuthToken())
  const [loginData, setLoginData] = useState<LoginRequest>({ email: '', password: '' })
  const [registerData, setRegisterData] = useState<RegisterRequest>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  })
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (hasAuthToken()) void loadProfile()
  }, [])

  async function loadProfile() {
    if (!hasAuthToken()) {
      setMessage('Sign in first. Your backend protects /api/Profile/GetProfile with JWT authorization.')
      return
    }
    setLoading(true)
    const data = await fetchPublicProfile()
    setProfile(data)
    setEditProfile(data ? normalizeProfile(data) : emptyProfile)
    setLoading(false)
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    const session = await login(loginData)
    setLoading(false)
    setIsOwner(Boolean(session))
    setMessage(session ? 'Signed in. Owner editing is available.' : 'Sign in failed. Check your email and password.')
    if (session) await loadProfile()
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    const result = await register(registerData)
    setLoading(false)
    setIsOwner(Boolean(result.session))
    setMessage(
      result.success
        ? result.session
          ? 'Account created and signed in. Owner editing is available.'
          : 'Account created. Sign in to start editing your profile.'
        : 'Registration failed. Check the fields and try again.',
    )
    if (result.success) {
      setRegisterData({ email: '', password: '', firstName: '', lastName: '' })
      if (result.session) await loadProfile()
    }
  }

  function handleLogout() {
    logout()
    setIsOwner(false)
    setMessage('Signed out.')
  }

  async function handleSave() {
    setLoading(true)
    const request = normalizeProfile(editProfile)
    const saved = profile?.id ? await updateProfile(request) : await createProfile(request)
    setLoading(false)
    if (!saved) {
      setMessage('Unable to save profile. Confirm the backend is running and you are authenticated.')
      return
    }
    setProfile(saved)
    setEditProfile(normalizeProfile(saved))
    setMessage('Profile saved.')
  }

  return {
    completion: useMemo(() => getProfileCompletion(profile), [profile]),
    editProfile,
    fullName: getProfileFullName(profile),
    handleLogin,
    handleLogout,
    handleRegister,
    handleSave,
    isOwner,
    loadProfile,
    loading,
    loginData,
    message,
    profile,
    registerData,
    setEditProfile,
    setLoginData,
    setRegisterData,
  }
}
