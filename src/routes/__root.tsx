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
import { ThemeProvider } from '@/components/ThemeProvider'
import '../i18n'
import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { env } from '@/config/env'

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import appCss from '../styles.css?url'
import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

function NotFoundComponent() {
  const { t } = useTranslation()
  return (
    <div className="p-4 text-center">
      <h1 className="text-xl font-bold">{t('notFound.title')}</h1>
      <p>{t('notFound.description')}</p>
      <a
        href="/"
        className="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        {t('notFound.goHome')}
      </a>
    </div>
  )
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
  notFoundComponent: NotFoundComponent,
})

function AppShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isSharePage = pathname.startsWith('/share')
  const isLandingPage = pathname === '/'
  const isAppPage = pathname === '/app'

  return (
    <div className={isAppPage ? '' : 'flex flex-col'}>
      {!isSharePage && <Header />}
      <main className={!isSharePage ? 'pt-16' : ''}>
        <Outlet />
      </main>
      {/* Footer: Smart sticky for dashboard, hidden for app/landing/share */}
      {!isLandingPage && !isSharePage && !isAppPage && <Footer />}
      <Toaster />
    </div>
  )
}

function RootComponent() {
  const router = useRouter()
  const { t } = useTranslation()
  return (
    <html suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <Suspense fallback={<div>{t('common.loading')}</div>}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <AuthProvider router={router}>
              <AppShell />
            </AuthProvider>
          </ThemeProvider>

          {env.isDev && <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              {
                name: t('devtools.router'),
                render: <TanStackRouterDevtoolsPanel />,
              },
              { ...TanStackQueryDevtools, name: t('devtools.query') },
            ]}
          />}
          <ReactQueryDevtools buttonPosition="bottom-left" />
        </Suspense>
        <Scripts />
      </body>
    </html>
  )
}
