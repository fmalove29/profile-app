import type { Profile } from '@/domain/profile/profile.types'
import { apiClient } from '@/infrastructure/http/api-client'
import { requestOrNull } from '@/infrastructure/http/request-or-null'

const emptyGuid = '00000000-0000-0000-0000-000000000000'

export async function fetchOwnerProfile(): Promise<Profile | null> {
  return getOrNull<Profile>('/api/Profile/GetProfile')
}

export async function createOwnerProfile(profile: Profile): Promise<Profile | null> {
  return postOrNull<Profile>('/api/Profile', sanitizeProfileRequest(profile), ['/api/profiles/me'])
}

export async function updateOwnerProfile(profile: Profile): Promise<Profile | null> {
  return putOrNull<Profile>('/api/Profile', sanitizeProfileRequest(profile), ['/api/profiles/me'])
}

export async function deleteOwnerProfile(): Promise<boolean> {
  const response = await requestOrNull<unknown>((candidate) => apiClient.request({ method: 'delete', url: candidate }), [
    '/api/profiles/me',
    '/api/Profile',
  ])
  return response !== null
}

function getOrNull<T>(url: string, fallbacks: string[] = []): Promise<T | null> {
  return requestOrNull<T>((candidate) => apiClient.get<T>(candidate), [url, ...fallbacks])
}

function postOrNull<T>(url: string, body: unknown, fallbacks: string[] = []): Promise<T | null> {
  return requestOrNull<T>((candidate) => apiClient.post<T>(candidate, body), [url, ...fallbacks])
}

function putOrNull<T>(url: string, body: unknown, fallbacks: string[] = []): Promise<T | null> {
  return requestOrNull<T>((candidate) => apiClient.put<T>(candidate, body), [url, ...fallbacks])
}

function sanitizeProfileRequest(profile: Profile): Profile {
  return {
    ...profile,
    userId: null,
    skills: normalizeCollectionIds(profile.skills),
    experiences: normalizeCollectionIds(profile.experiences),
    projects: normalizeCollectionIds(profile.projects),
    educations: normalizeCollectionIds(profile.educations),
    socialLinks: normalizeCollectionIds(profile.socialLinks),
    certifications: normalizeCollectionIds(profile.certifications),
  }
}

function normalizeCollectionIds<T extends { id: string | null }>(items: T[] | null): T[] {
  return (items ?? []).map((item) => ({
    ...item,
    id: item.id ?? emptyGuid,
  }))
}
