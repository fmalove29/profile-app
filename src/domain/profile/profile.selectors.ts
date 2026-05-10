import type { Profile } from './profile.types'

export function getProfileFullName(profile: Profile | null) {
  return [profile?.firstName, profile?.lastName].filter(Boolean).join(' ')
}

export function getProfileCompletion(profile: Profile | null) {
  if (!profile) return 0

  const checks = [
    profile.firstName,
    profile.lastName,
    profile.headline,
    profile.summary,
    profile.location,
    profile.email,
    profile.resumeUrl,
    profile.skills?.length,
    profile.experiences?.length,
    profile.projects?.length,
  ]

  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}
