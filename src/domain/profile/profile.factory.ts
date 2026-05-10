import type { Certification, Education, Experience, Profile, Project, Skill, SocialLink } from './profile.types'

export const emptyProfile: Profile = {
  id: null,
  userId: null,
  firstName: '',
  lastName: '',
  headline: '',
  summary: '',
  location: '',
  email: '',
  phoneNumber: '',
  resumeUrl: '',
  skills: [],
  experiences: [],
  projects: [],
  educations: [],
  socialLinks: [],
  certifications: [],
}

export const createSkill = (): Skill => ({ id: null, name: '', level: 60 })

export const createExperience = (): Experience => ({
  id: null,
  company: '',
  position: '',
  description: '',
  startDate: '',
  endDate: null,
  isCurrent: false,
})

export const createProject = (): Project => ({
  id: null,
  title: '',
  description: '',
  techStack: '',
  projectUrl: '',
  githubUrl: '',
})

export const createEducation = (): Education => ({
  id: null,
  school: '',
  degree: '',
  startDate: '',
  endDate: null,
})

export const createSocialLink = (): SocialLink => ({ id: null, platform: '', url: '' })

export const createCertification = (): Certification => ({ id: null, credentialUrl: '' })

export function normalizeProfile(profile: Profile): Profile {
  return {
    ...profile,
    skills: profile.skills ?? [],
    experiences: profile.experiences ?? [],
    projects: profile.projects ?? [],
    educations: profile.educations ?? [],
    socialLinks: profile.socialLinks ?? [],
    certifications: profile.certifications ?? [],
  }
}
