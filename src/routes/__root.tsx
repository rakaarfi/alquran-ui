import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { Toaster } from 'sonner'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { AuthProvider } from '@/context/AuthContext'
import '../i18n'
import { Suspense } from 'react'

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
    links: [{ rel: 'stylesheet', href: appCss, precedence: 'default' }],
  }),
  component: RootComponent,
  notFoundComponent: () => (
    <div className="p-4 text-center">
      <h1 className="text-xl font-bold">404 - Not Found</h1>
      <p>The requested page could not be found.</p>
      <a
        href="/"
        className="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Go Home
      </a>
    </div>
  ),
})

function AppShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isSharePage = pathname.startsWith('/share')

  return (
    <div className="flex flex-col min-h-screen">
      {!isSharePage && <Header />}
      <main className={`flex-grow ${!isSharePage ? 'pt-16' : ''}`}>
        <Outlet />
      </main>
      {!isSharePage && <Footer />}
      <Toaster />
    </div>
  )
}

function RootComponent() {
  const router = useRouter()
  return (
    <>
      <HeadContent />
      <Suspense fallback={<div>Loading...</div>}>
        <AuthProvider router={router}>
          <AppShell />
        </AuthProvider>

        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <ReactQueryDevtools buttonPosition="bottom-left" />
      </Suspense>
      <Scripts />
    </>
  )
}
