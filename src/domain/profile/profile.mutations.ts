import type { Profile, ProfileCollectionKey } from './profile.types'

export function updateProfileCollectionItem<K extends ProfileCollectionKey>(
  profile: Profile,
  key: K,
  index: number,
  patch: Partial<NonNullable<Profile[K]>[number]>,
): Profile {
  return {
    ...profile,
    [key]: (profile[key] ?? []).map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
  }
}

export function removeProfileCollectionItem<K extends ProfileCollectionKey>(profile: Profile, key: K, index: number): Profile {
  return {
    ...profile,
    [key]: (profile[key] ?? []).filter((_, itemIndex) => itemIndex !== index),
  }
}

export function appendProfileCollectionItem<K extends ProfileCollectionKey>(
  profile: Profile,
  key: K,
  item: NonNullable<Profile[K]>[number],
): Profile {
  return {
    ...profile,
    [key]: [...(profile[key] ?? []), item],
  }
}
