import { Suspense, lazy, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { DOMAINS } from '../data/domains'
import type { DomainId } from '../data/types'
import { useAtlasStore } from '../store/useAtlasStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGsapReveal } from '../hooks/useGsapReveal'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { ActionButton, ActionLink } from '../components/primitives/Action'
import { SelectField, TextField } from '../components/primitives/Field'
import { EyeIcon } from '../components/primitives/Icons'

const BrainCanvas = lazy(() =>
  import('../components/brain3d/BrainCanvas').then((m) => ({ default: m.BrainCanvas })),
)

type AuthMode = 'signin' | 'register'

export function AuthPage() {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  const profile = useAtlasStore((s) => s.profile)
  const signInLocal = useAtlasStore((s) => s.signInLocal)
  const updateProfileName = useAtlasStore((s) => s.updateProfileName)
  const signOutLocal = useAtlasStore((s) => s.signOutLocal)
  const savedCount = useAtlasStore((s) => s.bookmarkedSlugs.length)
  const collectionCount = useAtlasStore((s) => s.collections.length)
  const completedSteps = useAtlasStore((s) => Object.values(s.completedPathSteps).reduce((sum, list) => sum + list.length, 0))

  const [mode, setMode] = useState<AuthMode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [focusDomain, setFocusDomain] = useState<DomainId | 'all'>('all')
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [renameDraft, setRenameDraft] = useState('')

  useDocumentTitle('Account')
  useGsapReveal(ref, [])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Enter a passphrase of at least 6 characters for local demo validation.')
      return
    }
    if (mode === 'register' && name.trim().length < 2) {
      setError('Enter a display name of at least 2 characters.')
      return
    }
    const derivedName = mode === 'register' ? name.trim() : email.split('@')[0].replace(/[._-]+/g, ' ')
    signInLocal({
      name: derivedName,
      email: email.trim(),
      focusDomain,
      signedInAt: new Date().toISOString().slice(0, 10),
    })
    setError('')
    setPassword('')
    setStatusMsg('Local session started.')
  }

  return (
    <div ref={ref} className="pt-[56px] min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-stage text-stage-ink">
      <div className="lg:col-span-6 grid grid-rows-[minmax(360px,1fr)_auto] lg:h-[calc(100dvh-56px)] bg-[#070B0E] border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="relative w-full h-full min-h-[320px] overflow-hidden">
          <Suspense fallback={<div className="w-full h-full bg-[#070B0E]" />}>
            <BrainCanvas
              selectedSlug={null}
              activeDomain="all"
              viewPreset="overview"
              aiHighlightSlugs={[]}
              showLabels={false}
              interactive={false}
              reducedMotion={reducedMotion}
              onSelectTopic={() => undefined}
            />
          </Suspense>
        </div>
        <div data-anim="hero" className="bg-[#0B1216] text-stage-ink px-8 py-9 sm:px-12 lg:pb-20 border-t border-white/10">
          <h1 className="font-serif font-normal text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.04] max-w-[18ch]">
            Save your notes and progress in this browser.
          </h1>
          <p className="text-[13.5px] leading-[1.6] text-stage-muted max-w-[46ch] mt-3">
            No remote account database is connected yet. Your profile name, saved topics, and
            study sets stay in local storage and passphrases are never transmitted.
          </p>
        </div>
      </div>

      <div data-anim="hero" className="lg:col-span-6 bg-[#0A1015] flex items-center justify-center px-6 py-16 sm:px-14">
        <div className="w-full max-w-[420px]">
          {profile ? (
            <div className="flex flex-col gap-9">
              <div>
                <p className="font-display text-[12.5px] font-medium text-oxide-soft">Local profile</p>
                <h2 className="font-serif text-[46px] leading-[1.0] tracking-[-0.02em] text-stage-ink mt-1.5">{profile.name}</h2>
                <p className="text-[13px] text-stage-muted mt-2">{profile.email}</p>
              </div>

              <dl className="grid grid-cols-3 gap-6 border-t border-b border-white/12 py-6">
                <div>
                  <dt className="font-display text-[12px] text-stage-muted">Saved</dt>
                  <dd className="font-serif text-[38px] leading-none tabular-nums text-stage-ink mt-1.5">{savedCount}</dd>
                </div>
                <div>
                  <dt className="font-display text-[12px] text-stage-muted">Sets</dt>
                  <dd className="font-serif text-[38px] leading-none tabular-nums text-stage-ink mt-1.5">{collectionCount}</dd>
                </div>
                <div>
                  <dt className="font-display text-[12px] text-stage-muted">Completed</dt>
                  <dd className="font-serif text-[38px] leading-none tabular-nums text-stage-ink mt-1.5">{completedSteps}</dd>
                </div>
              </dl>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (renameDraft.trim().length < 2) {
                    setError('Display name must be at least 2 characters.')
                    return
                  }
                  updateProfileName(renameDraft)
                  setRenameDraft('')
                  setError('')
                  setStatusMsg('Updated local display name.')
                }}
                className="flex flex-col gap-4 [&_label]:text-stage-muted [&_input]:text-stage-ink [&_input]:border-white/25"
              >
                <TextField label="Update name" value={renameDraft} onChange={(e) => setRenameDraft(e.target.value)} placeholder="Your Name" error={error} />
                <ActionButton type="submit" tone="outline" size="sm" className="self-start">Save name</ActionButton>
              </form>

              {statusMsg && <p role="status" className="text-[13px] text-oxide-soft font-medium">{statusMsg}</p>}

              <div className="flex flex-wrap items-center gap-5 pt-5 border-t border-white/12">
                <ActionLink to="/universe?mode=3d" tone="oxide" size="sm">
                  Open 3D Brain
                </ActionLink>
                <ActionButton tone="text" onClick={() => { signOutLocal(); setStatusMsg('') }}>
                  End session
                </ActionButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-9">
              <div role="tablist" aria-label="Authentication mode" className="flex items-center gap-8 border-b border-white/12 pb-1">
                {([
                  { id: 'signin', label: 'Sign in' },
                  { id: 'register', label: 'Create profile' },
                ] as const).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={mode === item.id}
                    data-active={mode === item.id ? 'true' : 'false'}
                    onClick={() => { setMode(item.id); setError('') }}
                    className={cn(
                      'arch-link min-h-[40px] pb-2 font-display text-[14.5px] cursor-pointer',
                      mode === item.id ? 'text-stage-ink font-medium' : 'text-stage-muted hover:text-stage-ink',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6 [&_label]:text-stage-muted [&_input]:text-stage-ink [&_input]:border-white/25 [&_input]:placeholder:text-stage-muted/45 [&_select]:text-stage-ink [&_select]:border-white/25 [&_option]:bg-[#0D1419]">
                {mode === 'register' && (
                  <TextField label="Display name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" autoComplete="name" />
                )}
                <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" autoComplete="email" />
                <div className="relative">
                  <TextField
                    label="Passphrase"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                    className="absolute right-0 top-[24px] min-h-[38px] min-w-[38px] inline-flex items-center justify-center text-stage-muted hover:text-stage-ink cursor-pointer"
                  >
                    <EyeIcon off={showPassword} className="w-4 h-4" />
                  </button>
                </div>
                {mode === 'register' && (
                  <SelectField
                    label="Preferred brain region"
                    value={focusDomain}
                    side="top"
                    onValueChange={(val) => setFocusDomain(val as DomainId | 'all')}
                    options={[
                      {
                        value: 'all',
                        label: 'All brain regions',
                        description: 'Explore all seven disciplines across the bilateral network.',
                        meta: '20',
                        accent: '#EBA687',
                      },
                      ...DOMAINS.map((d) => ({
                        value: d.id,
                        label: d.label,
                        description: d.anatomicalZone,
                        meta: d.regionName,
                        accent: d.accentLight,
                      })),
                    ]}
                  />
                )}
                {error && <p role="alert" className="text-[13px] text-danger border-l-2 border-danger pl-3">{error}</p>}
                <ActionButton type="submit" tone="oxide" className="mt-3">
                  {mode === 'signin' ? 'Sign in locally' : 'Create profile'}
                </ActionButton>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
