import * as React from 'react'
import {
  BriefcaseBusiness,
  ExternalLink,
  GraduationCap,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Plus,
  RefreshCcw,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  createCertification,
  createEducation,
  createExperience,
  createProject,
  createSkill,
  createSocialLink,
} from '@/domain/profile/profile.factory'
import { appendProfileCollectionItem, removeProfileCollectionItem, updateProfileCollectionItem } from '@/domain/profile/profile.mutations'
import { getProfileFullName } from '@/domain/profile/profile.selectors'
import type { ProfileCollectionKey } from '@/domain/profile/profile.types'
import { useProfileWorkspace } from '@/application/profile/use-profile-workspace'
import { formatPeriod, toDateInput } from '@/shared/date/format-date'
import type { ProfileRequest, SkillRequest } from '@/types/api'

function App() {
  const {
    completion,
    editProfile,
    fullName,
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
  } = useProfileWorkspace()

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
          <div className="flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="inline-flex w-fit items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                <ShieldCheck className="size-4 text-emerald-600" />
                Recruiter view with owner-managed data
              </div>
              <div className="space-y-3">
                <h1 className="max-w-3xl text-4xl font-semibold tracking-normal text-slate-950 sm:text-5xl">
                  {fullName || 'Build your public credential profile'}
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-600">
                  Recruiters can review your profile, experience, projects, education, and links after the owner signs in and loads API-backed data.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={loadProfile} disabled={loading}>
                <RefreshCcw />
                Load my profile
              </Button>
              {isOwner ? (
                <Button variant="destructive" onClick={handleLogout}>
                  <LockKeyhole />
                  Sign out
                </Button>
              ) : null}
            </div>
          </div>

          <aside className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4">
            <StatusRow label="Profile status" value={profile ? 'Loaded' : 'Sign in required'} />
            <StatusRow label="Owner mode" value={isOwner ? 'Unlocked' : 'Signed out'} />
            <StatusRow label="Completion" value={`${completion}%`} />
            <div className="h-2 overflow-hidden rounded-sm bg-slate-200">
              <div className="h-full bg-emerald-600 transition-all" style={{ width: `${completion}%` }} />
            </div>
            {message ? <p className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">{message}</p> : null}
            {loading ? (
              <p className="inline-flex items-center gap-2 text-sm text-slate-600">
                <Loader2 className="size-4 animate-spin" />
                Working with the backend API
              </p>
            ) : null}
          </aside>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
        <div className="space-y-6">
          {profile ? <ProfilePreview profile={profile} /> : <EmptyProfile />}
          {isOwner ? (
            <OwnerEditor profile={editProfile} setProfile={setEditProfile} onSave={handleSave} loading={loading} />
          ) : null}
        </div>

        <aside className="space-y-6">
          <AuthPanel
            title="Owner login"
            description="Sign in to edit the profile connected to your backend account."
            icon={<LockKeyhole className="size-4" />}
          >
            <form className="space-y-4" onSubmit={handleLogin}>
              <InputField label="Email" value={loginData.email ?? ''} onChange={(value) => setLoginData((prev) => ({ ...prev, email: value }))} />
              <InputField label="Password" type="password" value={loginData.password ?? ''} onChange={(value) => setLoginData((prev) => ({ ...prev, password: value }))} />
              <Button type="submit" className="w-full" disabled={loading}>
                <LockKeyhole />
                Sign in
              </Button>
            </form>
          </AuthPanel>

          <AuthPanel
            title="Register as owner"
            description="Create a profile owner account before editing credentials."
            icon={<UserPlus className="size-4" />}
          >
            <form className="space-y-4" onSubmit={handleRegister}>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <InputField label="First name" value={registerData.firstName ?? ''} onChange={(value) => setRegisterData((prev) => ({ ...prev, firstName: value }))} />
                <InputField label="Last name" value={registerData.lastName ?? ''} onChange={(value) => setRegisterData((prev) => ({ ...prev, lastName: value }))} />
              </div>
              <InputField label="Email" value={registerData.email ?? ''} onChange={(value) => setRegisterData((prev) => ({ ...prev, email: value }))} />
              <InputField label="Password" type="password" value={registerData.password ?? ''} onChange={(value) => setRegisterData((prev) => ({ ...prev, password: value }))} />
              <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
                <UserPlus />
                Register
              </Button>
            </form>
          </AuthPanel>
        </aside>
      </div>
    </main>
  )
}

function ProfilePreview({ profile }: { profile: ProfileRequest }) {
  const skills = profile.skills ?? []
  const experiences = profile.experiences ?? []
  const projects = profile.projects ?? []
  const educations = profile.educations ?? []
  const links = profile.socialLinks ?? []
  const certifications = profile.certifications ?? []

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-6 border-b border-slate-200 p-5 md:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-emerald-700">Candidate profile</p>
            <h2 className="mt-1 text-3xl font-semibold text-slate-950">{getProfileFullName(profile) || 'Unnamed candidate'}</h2>
            <p className="mt-2 text-base text-slate-600">{profile.headline || 'No headline added yet.'}</p>
          </div>
          <p className="max-w-3xl text-sm leading-7 text-slate-700">{profile.summary || 'No professional summary provided.'}</p>
        </div>

        <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <ContactLine icon={<MapPin className="size-4" />} value={profile.location} fallback="Location not set" />
          <ContactLine icon={<Mail className="size-4" />} value={profile.email} fallback="Email not set" />
          <ContactLine icon={<Phone className="size-4" />} value={profile.phoneNumber} fallback="Phone not set" />
          {profile.resumeUrl ? (
            <a className="inline-flex items-center gap-2 font-medium text-slate-950 hover:text-emerald-700" href={profile.resumeUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="size-4" />
              Open resume
            </a>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-2">
        <PreviewSection title="Skills">
          <div className="grid gap-3">
            {skills.length ? skills.map((skill, index) => <SkillMeter key={skill.id ?? index} skill={skill} />) : <EmptyText label="No skills added." />}
          </div>
        </PreviewSection>

        <PreviewSection title="Experience">
          <Timeline items={experiences.map((item) => ({
            title: item.position || 'Untitled role',
            subtitle: item.company,
            detail: item.description,
            meta: formatPeriod(item.startDate, item.endDate, item.isCurrent),
          }))} />
        </PreviewSection>

        <PreviewSection title="Projects">
          <div className="space-y-3">
            {projects.length ? projects.map((project, index) => (
              <ArticleCard key={project.id ?? index} title={project.title || 'Untitled project'} meta={project.techStack} detail={project.description} />
            )) : <EmptyText label="No projects added." />}
          </div>
        </PreviewSection>

        <PreviewSection title="Education">
          <Timeline icon={<GraduationCap className="size-4" />} items={educations.map((item) => ({
            title: item.degree || 'Degree not set',
            subtitle: item.school,
            meta: formatPeriod(item.startDate, item.endDate),
          }))} />
        </PreviewSection>

        <PreviewSection title="Social links">
          <LinkList links={links.map((link) => ({ label: link.platform || 'Profile link', url: link.url }))} />
        </PreviewSection>

        <PreviewSection title="Certifications">
          <LinkList links={certifications.map((cert, index) => ({ label: `Credential ${index + 1}`, url: cert.credentialUrl }))} />
        </PreviewSection>
      </div>
    </section>
  )
}

function OwnerEditor({
  profile,
  setProfile,
  onSave,
  loading,
}: {
  profile: ProfileRequest
  setProfile: React.Dispatch<React.SetStateAction<ProfileRequest>>
  onSave: () => void
  loading: boolean
}) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-950">Edit credential profile</h2>
          <p className="mt-1 text-sm text-slate-600">Changes are saved through the profile aggregate API.</p>
        </div>
        <Button onClick={onSave} disabled={loading}>
          <Save />
          Save profile
        </Button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <InputField label="First name" value={profile.firstName ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, firstName: value }))} />
        <InputField label="Last name" value={profile.lastName ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, lastName: value }))} />
        <InputField label="Headline" value={profile.headline ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, headline: value }))} />
        <InputField label="Location" value={profile.location ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, location: value }))} />
        <InputField label="Email" value={profile.email ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, email: value }))} />
        <InputField label="Phone" value={profile.phoneNumber ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, phoneNumber: value }))} />
        <InputField label="Resume URL" value={profile.resumeUrl ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, resumeUrl: value }))} />
        <TextAreaField label="Summary" value={profile.summary ?? ''} onChange={(value) => setProfile((prev) => ({ ...prev, summary: value }))} />
      </div>

      <div className="mt-6 grid gap-5">
        <CollectionEditor title="Skills" onAdd={() => appendEditorItem(setProfile, 'skills', createSkill())}>
          {(profile.skills ?? []).map((skill, index) => (
            <EditorRow key={skill.id ?? index} onRemove={() => removeEditorItem(setProfile, 'skills', index)}>
              <InputField label="Name" value={skill.name ?? ''} onChange={(value) => updateEditorItem(setProfile, 'skills', index, { name: value })} />
              <InputField label="Level" type="number" value={String(skill.level ?? 0)} onChange={(value) => updateEditorItem(setProfile, 'skills', index, { level: Number(value) })} />
            </EditorRow>
          ))}
        </CollectionEditor>

        <CollectionEditor title="Experience" onAdd={() => appendEditorItem(setProfile, 'experiences', createExperience())}>
          {(profile.experiences ?? []).map((item, index) => (
            <EditorRow key={item.id ?? index} onRemove={() => removeEditorItem(setProfile, 'experiences', index)}>
              <InputField label="Company" value={item.company ?? ''} onChange={(value) => updateEditorItem(setProfile, 'experiences', index, { company: value })} />
              <InputField label="Position" value={item.position ?? ''} onChange={(value) => updateEditorItem(setProfile, 'experiences', index, { position: value })} />
              <InputField label="Start date" type="date" value={toDateInput(item.startDate)} onChange={(value) => updateEditorItem(setProfile, 'experiences', index, { startDate: value })} />
              <InputField label="End date" type="date" value={toDateInput(item.endDate)} onChange={(value) => updateEditorItem(setProfile, 'experiences', index, { endDate: value || null, isCurrent: !value })} />
              <TextAreaField label="Description" value={item.description ?? ''} onChange={(value) => updateEditorItem(setProfile, 'experiences', index, { description: value })} />
            </EditorRow>
          ))}
        </CollectionEditor>

        <CollectionEditor title="Projects" onAdd={() => appendEditorItem(setProfile, 'projects', createProject())}>
          {(profile.projects ?? []).map((item, index) => (
            <EditorRow key={item.id ?? index} onRemove={() => removeEditorItem(setProfile, 'projects', index)}>
              <InputField label="Title" value={item.title ?? ''} onChange={(value) => updateEditorItem(setProfile, 'projects', index, { title: value })} />
              <InputField label="Tech stack" value={item.techStack ?? ''} onChange={(value) => updateEditorItem(setProfile, 'projects', index, { techStack: value })} />
              <InputField label="Project URL" value={item.projectUrl ?? ''} onChange={(value) => updateEditorItem(setProfile, 'projects', index, { projectUrl: value })} />
              <InputField label="GitHub URL" value={item.githubUrl ?? ''} onChange={(value) => updateEditorItem(setProfile, 'projects', index, { githubUrl: value })} />
              <TextAreaField label="Description" value={item.description ?? ''} onChange={(value) => updateEditorItem(setProfile, 'projects', index, { description: value })} />
            </EditorRow>
          ))}
        </CollectionEditor>

        <CollectionEditor title="Education" onAdd={() => appendEditorItem(setProfile, 'educations', createEducation())}>
          {(profile.educations ?? []).map((item, index) => (
            <EditorRow key={item.id ?? index} onRemove={() => removeEditorItem(setProfile, 'educations', index)}>
              <InputField label="School" value={item.school ?? ''} onChange={(value) => updateEditorItem(setProfile, 'educations', index, { school: value })} />
              <InputField label="Degree" value={item.degree ?? ''} onChange={(value) => updateEditorItem(setProfile, 'educations', index, { degree: value })} />
              <InputField label="Start date" type="date" value={toDateInput(item.startDate)} onChange={(value) => updateEditorItem(setProfile, 'educations', index, { startDate: value })} />
              <InputField label="End date" type="date" value={toDateInput(item.endDate)} onChange={(value) => updateEditorItem(setProfile, 'educations', index, { endDate: value || null })} />
            </EditorRow>
          ))}
        </CollectionEditor>

        <CollectionEditor title="Links and credentials" onAdd={() => appendEditorItem(setProfile, 'socialLinks', createSocialLink())}>
          {(profile.socialLinks ?? []).map((item, index) => (
            <EditorRow key={item.id ?? index} onRemove={() => removeEditorItem(setProfile, 'socialLinks', index)}>
              <InputField label="Platform" value={item.platform ?? ''} onChange={(value) => updateEditorItem(setProfile, 'socialLinks', index, { platform: value })} />
              <InputField label="URL" value={item.url ?? ''} onChange={(value) => updateEditorItem(setProfile, 'socialLinks', index, { url: value })} />
            </EditorRow>
          ))}
          <Button variant="outline" size="sm" onClick={() => appendEditorItem(setProfile, 'certifications', createCertification())}>
            <Plus />
            Add credential
          </Button>
          {(profile.certifications ?? []).map((item, index) => (
            <EditorRow key={item.id ?? index} onRemove={() => removeEditorItem(setProfile, 'certifications', index)}>
              <InputField label="Credential URL" value={item.credentialUrl ?? ''} onChange={(value) => updateEditorItem(setProfile, 'certifications', index, { credentialUrl: value })} />
            </EditorRow>
          ))}
        </CollectionEditor>
      </div>
    </section>
  )
}

function AuthPanel({ title, description, icon, children }: { title: string; description: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-start gap-3">
        <span className="mt-0.5 rounded-md bg-emerald-50 p-2 text-emerald-700">{icon}</span>
        <div>
          <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

function CollectionEditor({ title, onAdd, children }: { title: string; onAdd: () => void; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-slate-200 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-950">{title}</h3>
        <Button variant="outline" size="sm" onClick={onAdd}>
          <Plus />
          Add
        </Button>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

function EditorRow({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 md:grid-cols-2">
      {children}
      <div className="md:col-span-2">
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <Trash2 />
          Remove
        </Button>
      </div>
    </div>
  )
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-normal text-slate-500">{title}</h3>
      {children}
    </section>
  )
}

function SkillMeter({ skill }: { skill: SkillRequest }) {
  const level = Math.max(0, Math.min(100, skill.level ?? 0))
  return (
    <div className="rounded-md border border-slate-200 p-3">
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-900">{skill.name || 'Unnamed skill'}</span>
        <span className="text-slate-500">{level}%</span>
      </div>
      <div className="h-2 rounded-sm bg-slate-100">
        <div className="h-full rounded-sm bg-slate-900" style={{ width: `${level}%` }} />
      </div>
    </div>
  )
}

function Timeline({ items, icon = <BriefcaseBusiness className="size-4" /> }: { items: Array<{ title: string; subtitle?: string | null; detail?: string | null; meta?: string }>; icon?: React.ReactNode }) {
  if (!items.length) return <EmptyText label="Nothing added yet." />
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={`${item.title}-${index}`} className="flex gap-3 rounded-md border border-slate-200 p-3">
          <span className="mt-1 text-slate-500">{icon}</span>
          <div>
            <p className="font-medium text-slate-950">{item.title}</p>
            <p className="text-sm text-slate-600">{[item.subtitle, item.meta].filter(Boolean).join(' | ')}</p>
            {item.detail ? <p className="mt-2 text-sm leading-6 text-slate-700">{item.detail}</p> : null}
          </div>
        </div>
      ))}
    </div>
  )
}

function ArticleCard({ title, meta, detail }: { title: string; meta?: string | null; detail?: string | null }) {
  return (
    <article className="rounded-md border border-slate-200 p-3">
      <p className="font-medium text-slate-950">{title}</p>
      {meta ? <p className="mt-1 text-sm text-emerald-700">{meta}</p> : null}
      {detail ? <p className="mt-2 text-sm leading-6 text-slate-700">{detail}</p> : null}
    </article>
  )
}

function LinkList({ links }: { links: Array<{ label: string; url: string | null }> }) {
  const usableLinks = links.filter((link) => link.url)
  if (!usableLinks.length) return <EmptyText label="No links added." />
  return (
    <div className="flex flex-wrap gap-2">
      {usableLinks.map((link, index) => (
        <a key={`${link.label}-${index}`} href={link.url ?? '#'} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 hover:border-emerald-300 hover:text-emerald-700">
          {link.label}
          <ExternalLink className="size-3.5" />
        </a>
      ))}
    </div>
  )
}

function EmptyProfile() {
  return (
    <section className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
      <h2 className="text-2xl font-semibold text-slate-950">No public profile loaded</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
        Start the backend API, then sign in as the owner to load or create a profile.
      </p>
    </section>
  )
}

function InputField({ label, type = 'text', value, onChange }: { label: string; type?: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-medium text-slate-800">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
      />
    </label>
  )
}

function TextAreaField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-medium text-slate-800 md:col-span-2">
      {label}
      <textarea
        rows={4}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
      />
    </label>
  )
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-950">{value}</span>
    </div>
  )
}

function ContactLine({ icon, value, fallback }: { icon: React.ReactNode; value: string | null; fallback: string }) {
  return (
    <p className="flex items-center gap-2">
      <span className="text-slate-500">{icon}</span>
      <span>{value || fallback}</span>
    </p>
  )
}

function EmptyText({ label }: { label: string }) {
  return <p className="rounded-md border border-dashed border-slate-300 px-3 py-4 text-sm text-slate-500">{label}</p>
}

function updateEditorItem<K extends ProfileCollectionKey>(
  setProfile: React.Dispatch<React.SetStateAction<ProfileRequest>>,
  key: K,
  index: number,
  patch: Partial<NonNullable<ProfileRequest[K]>[number]>,
) {
  setProfile((prev) => updateProfileCollectionItem(prev, key, index, patch))
}

function appendEditorItem<K extends ProfileCollectionKey>(
  setProfile: React.Dispatch<React.SetStateAction<ProfileRequest>>,
  key: K,
  item: NonNullable<ProfileRequest[K]>[number],
) {
  setProfile((prev) => appendProfileCollectionItem(prev, key, item))
}

function removeEditorItem<K extends ProfileCollectionKey>(
  setProfile: React.Dispatch<React.SetStateAction<ProfileRequest>>,
  key: K,
  index: number,
) {
  setProfile((prev) => removeProfileCollectionItem(prev, key, index))
}

export default App

