import { Navigate, createBrowserRouter } from 'react-router-dom'
import { ShellLayout } from './ShellLayout'
import { DiscoverPage } from '../pages/DiscoverPage'
import { LegacyEntryRedirect } from '../pages/LegacyEntryRedirect'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ShellLayout />,
    hydrateFallbackElement: (
      <div className="min-h-dvh w-full bg-gallery flex items-center justify-center font-mono text-[11px] tracking-[0.12em] uppercase text-ash">
        Preparing ATLAS ZERO
      </div>
    ),
    children: [
      { index: true, element: <DiscoverPage /> },
      {
        path: 'universe',
        lazy: async () => ({ Component: (await import('../pages/UniversePage')).UniversePage }),
      },
      {
        path: 'explore',
        lazy: async () => ({ Component: (await import('../pages/ExplorePage')).ExplorePage }),
      },
      {
        path: 'topic/:slug',
        lazy: async () => ({ Component: (await import('../pages/TopicDetailPage')).TopicDetailPage }),
      },
      {
        path: 'paths',
        lazy: async () => ({ Component: (await import('../pages/KnowledgePathsPage')).KnowledgePathsPage }),
      },
      {
        path: 'collections',
        lazy: async () => ({ Component: (await import('../pages/CollectionsPage')).CollectionsPage }),
      },
      {
        path: 'search',
        lazy: async () => ({ Component: (await import('../pages/SearchPage')).SearchPage }),
      },
      {
        path: 'auth',
        lazy: async () => ({ Component: (await import('../pages/AuthPage')).AuthPage }),
      },
      { path: 'atlas', element: <Navigate to="/universe" replace /> },
      { path: 'library', element: <Navigate to="/collections" replace /> },
      { path: 'entry/:slug', element: <LegacyEntryRedirect /> },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('../pages/NotFoundPage')).NotFoundPage }),
      },
    ],
  },
])
