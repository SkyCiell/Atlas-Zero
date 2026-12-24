import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  DomainId,
  ExplorationMode,
  LocalResearcher,
  NeuralViewPreset,
  UserCollection,
} from '../data/types'

interface AtlasState {
  // Persisted workspace data
  bookmarkedSlugs: string[]
  recentSlugs: string[]
  collections: UserCollection[]
  completedPathSteps: Record<string, string[]>
  profile: LocalResearcher | null

  // Shared 3D / 2D spatial context (preserved across mode switches!)
  explorationMode: ExplorationMode
  selectedSlug: string | null
  activeDomain: DomainId | 'all'
  viewPreset: NeuralViewPreset
  isCommandOpen: boolean

  // Atlas AI & Spatial Highlight State
  isAiOpen: boolean
  aiHighlightSlugs: string[]
  aiHighlightDomain: DomainId | null
  aiDraftPrompt: string | null

  // Optional Audio State (always starts muted/paused to respect autoplay policies)
  audioEnabled: boolean
  audioMasterVolume: number
  audioAmbienceVolume: number
  audioVoiceVolume: number
  audioMuted: boolean
  audioVoiceName: string | null

  // Actions
  toggleBookmark: (slug: string) => void
  recordVisit: (slug: string) => void
  createCollection: (name: string, note: string) => UserCollection
  updateCollection: (id: string, name: string, note: string) => void
  deleteCollection: (id: string) => void
  toggleTopicInCollection: (collectionId: string, slug: string) => void
  togglePathStep: (pathId: string, slug: string) => void

  setExplorationMode: (mode: ExplorationMode) => void
  setSelectedSlug: (slug: string | null) => void
  setActiveDomain: (domain: DomainId | 'all') => void
  setViewPreset: (preset: NeuralViewPreset) => void

  signInLocal: (profile: LocalResearcher) => void
  updateProfileName: (name: string) => void
  signOutLocal: () => void

  openCommand: () => void
  closeCommand: () => void
  toggleCommand: () => void

  openAi: (draftPrompt?: string) => void
  closeAi: () => void
  toggleAi: () => void
  clearAiDraftPrompt: () => void
  setAiHighlights: (slugs: string[], domain?: DomainId | null) => void
  clearAiHighlights: () => void

  setAudioEnabled: (enabled: boolean) => void
  setAudioMasterVolume: (v: number) => void
  setAudioAmbienceVolume: (v: number) => void
  setAudioVoiceVolume: (v: number) => void
  setAudioMuted: (muted: boolean) => void
  setAudioVoiceName: (name: string | null) => void
}

export const useAtlasStore = create<AtlasState>()(
  persist(
    (set, get) => ({
      bookmarkedSlugs: [],
      recentSlugs: [],
      collections: [],
      completedPathSteps: {},
      profile: null,

      explorationMode: '3d',
      selectedSlug: 'artificial-intelligence',
      activeDomain: 'all',
      viewPreset: 'overview',
      isCommandOpen: false,

      isAiOpen: false,
      aiHighlightSlugs: [],
      aiHighlightDomain: null,
      aiDraftPrompt: null,

      audioEnabled: false,
      audioMasterVolume: 0.72,
      audioAmbienceVolume: 0.35,
      audioVoiceVolume: 0.9,
      audioMuted: false,
      audioVoiceName: null,

      toggleBookmark: (slug) =>
        set((state) => {
          const exists = state.bookmarkedSlugs.includes(slug)
          return {
            bookmarkedSlugs: exists
              ? state.bookmarkedSlugs.filter((s) => s !== slug)
              : [slug, ...state.bookmarkedSlugs],
          }
        }),

      recordVisit: (slug) =>
        set((state) => ({
          recentSlugs: [slug, ...state.recentSlugs.filter((s) => s !== slug)].slice(0, 10),
        })),

      createCollection: (name, note) => {
        const next: UserCollection = {
          id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: name.trim(),
          note: note.trim(),
          topicSlugs: [],
          createdAt: new Date().toISOString().slice(0, 10),
        }
        set((state) => ({ collections: [next, ...state.collections] }))
        return next
      },

      updateCollection: (id, name, note) =>
        set((state) => ({
          collections: state.collections.map((col) =>
            col.id === id ? { ...col, name: name.trim(), note: note.trim() } : col,
          ),
        })),

      deleteCollection: (id) =>
        set((state) => ({
          collections: state.collections.filter((col) => col.id !== id),
        })),

      toggleTopicInCollection: (collectionId, slug) =>
        set((state) => ({
          collections: state.collections.map((col) => {
            if (col.id !== collectionId) return col
            const exists = col.topicSlugs.includes(slug)
            return {
              ...col,
              topicSlugs: exists
                ? col.topicSlugs.filter((s) => s !== slug)
                : [...col.topicSlugs, slug],
            }
          }),
        })),

      togglePathStep: (pathId, slug) =>
        set((state) => {
          const current = state.completedPathSteps[pathId] ?? []
          const exists = current.includes(slug)
          return {
            completedPathSteps: {
              ...state.completedPathSteps,
              [pathId]: exists ? current.filter((s) => s !== slug) : [...current, slug],
            },
          }
        }),

      setExplorationMode: (mode) => set({ explorationMode: mode }),
      setSelectedSlug: (slug) => set({ selectedSlug: slug }),
      setActiveDomain: (domain) => set({ activeDomain: domain }),
      setViewPreset: (preset) => set({ viewPreset: preset }),

      signInLocal: (profile) => set({ profile }),
      updateProfileName: (name) =>
        set((state) => (state.profile ? { profile: { ...state.profile, name: name.trim() } } : {})),
      signOutLocal: () => set({ profile: null }),

      openCommand: () => set({ isCommandOpen: true }),
      closeCommand: () => set({ isCommandOpen: false }),
      toggleCommand: () => set({ isCommandOpen: !get().isCommandOpen }),

      openAi: (draftPrompt) => set({ isAiOpen: true, aiDraftPrompt: draftPrompt ?? null }),
      closeAi: () => set({ isAiOpen: false }),
      toggleAi: () => set({ isAiOpen: !get().isAiOpen }),
      clearAiDraftPrompt: () => set({ aiDraftPrompt: null }),
      setAiHighlights: (slugs, domain = null) => set({ aiHighlightSlugs: slugs, aiHighlightDomain: domain }),
      clearAiHighlights: () => set({ aiHighlightSlugs: [], aiHighlightDomain: null }),

      setAudioEnabled: (enabled) => set({ audioEnabled: enabled }),
      setAudioMasterVolume: (v) => set({ audioMasterVolume: Math.max(0, Math.min(1, v)) }),
      setAudioAmbienceVolume: (v) => set({ audioAmbienceVolume: Math.max(0, Math.min(1, v)) }),
      setAudioVoiceVolume: (v) => set({ audioVoiceVolume: Math.max(0, Math.min(1, v)) }),
      setAudioMuted: (muted) => set({ audioMuted: muted }),
      setAudioVoiceName: (name) => set({ audioVoiceName: name }),
    }),
    {
      name: 'atlas-zero-brain-v4',
      partialize: (state) => ({
        bookmarkedSlugs: state.bookmarkedSlugs,
        recentSlugs: state.recentSlugs,
        collections: state.collections,
        completedPathSteps: state.completedPathSteps,
        profile: state.profile,
        explorationMode: state.explorationMode,
        audioMasterVolume: state.audioMasterVolume,
        audioAmbienceVolume: state.audioAmbienceVolume,
        audioVoiceVolume: state.audioVoiceVolume,
        audioVoiceName: state.audioVoiceName,
      }),
    },
  ),
)
