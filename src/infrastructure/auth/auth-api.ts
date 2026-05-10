import { setAuthToken } from '@/lib/auth-token'
import type { AuthSession, LoginCredentials, RegisterOwnerCommand, RegisterResult } from '@/domain/auth/auth.types'
import { apiClient } from '@/infrastructure/http/api-client'
import { isRecord, readNestedString, readString } from '@/infrastructure/http/api-error'
import { requestOrNull } from '@/infrastructure/http/request-or-null'

export async function loginOwner(request: LoginCredentials): Promise<AuthSession | null> {
  const response = await postOrNull<unknown>('/api/Login', request, ['/api/auth/login'])
  const session = parseAuthSession(response)
  if (session?.token) setAuthToken(session.token)
  return session
}

export async function registerOwner(request: RegisterOwnerCommand): Promise<RegisterResult> {
  const response = await postOrNull<unknown>('/api/Register', request, ['/api/auth/register'])
  if (response === null) return { success: false, session: null }

  const session = parseAuthSession(response)
  if (session?.token) setAuthToken(session.token)
  return { success: true, session }
}

function postOrNull<T>(url: string, body: unknown, fallbacks: string[] = []): Promise<T | null> {
  return requestOrNull<T>((candidate) => apiClient.post<T>(candidate, body), [url, ...fallbacks])
}

function parseAuthSession(response: unknown): AuthSession | null {
  if (!response) return null
  if (typeof response === 'string') return { token: response }
  if (!isRecord(response)) return null

  const token =
    readString(response, 'token') ??
    readString(response, 'jwtToken') ??
    readString(response, 'accessToken') ??
    readString(response, 'bearerToken') ??
    readNestedString(response, 'data', 'token') ??
    readNestedString(response, 'data', 'accessToken')

  if (!token) return null

  return {
    token,
    expiresAt: readString(response, 'expiresAt') ?? readString(response, 'expiration'),
    userId: readString(response, 'userId'),
    email: readString(response, 'email'),
  }
}
