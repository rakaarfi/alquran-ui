import { createFileRoute, Link, Outlet, Navigate, useLocation } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import {
  BookMarkedIcon,
  LayoutDashboardIcon,
  ShieldIcon,
  SettingsIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { VerificationWarning } from '@/components/VerificationWarning'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export const Route = createFileRoute('/_auth')({
  component: AuthLayout,
})

function AuthLayout() {
  const { t } = useTranslation()
  const { session, isHydrated } = useAuth()
  const location = useLocation()

  if (!isHydrated) {
    return (
      <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" search={{ redirect: location.pathname }} />
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-64 border-r bg-muted/30 p-4 shrink-0 overflow-y-auto">
        <nav className="flex flex-col gap-2">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-accent"
            activeOptions={{ exact: true }}
            activeProps={{ className: 'bg-accent font-semibold' }}
          >
            <LayoutDashboardIcon className="h-4 w-4" />
            <span>{t('dashboard.overview')}</span>
          </Link>
          <Link
            to="/dashboard/collections"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-accent"
            activeProps={{ className: 'bg-accent font-semibold' }}
          >
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCollections')}</span>
          </Link>
          <Link
            to="/dashboard/curriculums"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-accent"
            activeProps={{ className: 'bg-accent font-semibold' }}
          >
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCurriculums')}</span>
          </Link>
          <Link
            to="/dashboard/settings"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-accent"
            activeProps={{ className: 'bg-accent font-semibold' }}
          >
            <SettingsIcon className="h-4 w-4" />
            <span>{t('dashboard.settings')}</span>
          </Link>
          {session?.role === 'admin' && (
            <>
              <div className="mt-4 pt-4 border-t">
                <h3 className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {t('dashboard.admin')}
                </h3>
              </div>
              <Link
                to="/dashboard/admin-users"
                className="flex items-center gap-2 p-2 rounded-md hover:bg-accent"
                activeProps={{ className: 'bg-accent font-semibold' }}
              >
                <ShieldIcon className="h-4 w-4" />
                <span>{t('admin.sidebar.userManagement')}</span>
              </Link>
            </>
          )}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto bg-muted/20">
        {!session.isVerified && <VerificationWarning />}
        <Breadcrumbs />
        <div className="px-6 pb-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
