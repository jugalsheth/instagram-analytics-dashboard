import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface InstagramCredentials {
  accessToken: string | null
  userId: string | null
  username: string | null
}

export interface InstagramProfile {
  id: string
  username: string
  followers_count: number
  follows_count: number
  media_count: number
  profile_picture_url?: string
}

export interface InstagramMedia {
  id: string
  caption?: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  media_url: string
  permalink: string
  timestamp: string
  like_count?: number
  comments_count?: number
  insights?: {
    engagement?: number
    impressions?: number
    reach?: number
    saved?: number
  }
}

interface AppState {
  credentials: InstagramCredentials
  profile: InstagramProfile | null
  media: InstagramMedia[]
  isLoading: boolean
  error: string | null
  dataSource: 'api' | 'csv' | null
  setCredentials: (credentials: Partial<InstagramCredentials>) => void
  setProfile: (profile: InstagramProfile | null) => void
  setMedia: (media: InstagramMedia[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setDataSource: (source: 'api' | 'csv' | null) => void
  clearCredentials: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      credentials: {
        accessToken: null,
        userId: null,
        username: null,
      },
      profile: null,
      media: [],
      isLoading: false,
      error: null,
      dataSource: null,
      setCredentials: (newCredentials) =>
        set((state) => ({
          credentials: { ...state.credentials, ...newCredentials },
        })),
      setProfile: (profile) => set({ profile }),
      setMedia: (media) => set({ media }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      setDataSource: (dataSource) => set({ dataSource }),
      clearCredentials: () =>
        set({
          credentials: { accessToken: null, userId: null, username: null },
          profile: null,
          media: [],
          dataSource: null,
        }),
    }),
    {
      name: 'instagram-analytics-storage',
      partialize: (state) => ({
        credentials: state.credentials,
        profile: state.profile,
        media: state.media,
        dataSource: state.dataSource,
      }),
    }
  )
)

