export interface BaseChildItem {
  id: string | null
}

export interface Certification extends BaseChildItem {
  credentialUrl: string | null
}

export interface Education extends BaseChildItem {
  school: string | null
  degree: string | null
  startDate: string
  endDate: string | null
}

export interface Experience extends BaseChildItem {
  company: string | null
  position: string | null
  description: string | null
  startDate: string
  endDate: string | null
  isCurrent: boolean
}

export interface Project extends BaseChildItem {
  title: string | null
  description: string | null
  techStack: string | null
  projectUrl: string | null
  githubUrl: string | null
}

export interface Skill extends BaseChildItem {
  name: string | null
  level: number | null
}

export interface SocialLink extends BaseChildItem {
  platform: string | null
  url: string | null
}

export interface Profile {
  id: string | null
  userId: string | null
  firstName: string | null
  lastName: string | null
  headline: string | null
  summary: string | null
  location: string | null
  email: string | null
  phoneNumber: string | null
  resumeUrl: string | null
  skills: Skill[] | null
  experiences: Experience[] | null
  projects: Project[] | null
  educations: Education[] | null
  socialLinks: SocialLink[] | null
  certifications: Certification[] | null
}

export type ProfileCollectionKey =
  | 'skills'
  | 'experiences'
  | 'projects'
  | 'educations'
  | 'socialLinks'
  | 'certifications'
