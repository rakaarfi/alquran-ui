import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouterState, // <-- Import baru
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { Toaster } from 'sonner'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import Header from '@/components/Header'
import { AuthProvider } from '@/context/AuthContext'
import '../i18n';
import { Suspense } from 'react';

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import appCss from '../styles.css?url'
import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Al-Quran Tajwid Filter' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
  notFoundComponent: () => (
    <div className="p-4 text-center">
      <h1 className="text-xl font-bold">404 - Not Found</h1>
      <p>The requested page could not be found.</p>
      <a href="/" className="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
        Go Home
      </a>
    </div>
  ),
})

function RootDocument({ children }: { children: React.ReactNode }) {
  // Gunakan hook untuk mendapatkan path URL saat ini
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Tentukan apakah kita berada di halaman berbagi
  const isSharePage = pathname.startsWith('/share');

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Suspense fallback={<div>Loading...</div>}>
          <AuthProvider>
            {/* Hanya tampilkan Header jika BUKAN halaman berbagi */}
            {!isSharePage && <Header />}
            
            {/* Main content akan menyesuaikan padding atasnya */}
            <main className={!isSharePage ? 'pt-16' : ''}>
              <Outlet />
            </main>
            <Toaster />
          </AuthProvider>

          {/* Devtools bisa tetap ada, mereka tidak akan muncul di produksi */}
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              { name: 'Tanstack Router', render: <TanStackRouterDevtoolsPanel /> },
              TanStackQueryDevtools,
            ]}
          />
          <ReactQueryDevtools buttonPosition="bottom-left" />
        </Suspense>
        <Scripts />
      </body>
    </html>
  )
}