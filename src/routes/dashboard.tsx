import { createFileRoute, Link, Outlet, Navigate } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import {
  BookMarkedIcon,
  LayoutDashboardIcon,
  SlidersHorizontalIcon,
  ShieldIcon,
  SettingsIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'

export const Route = createFileRoute('/dashboard')({
  component: DashboardLayout,
})

function DashboardLayout() {
  const { t } = useTranslation()
  const { session, isHydrated } = useAuth()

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

  // Tambahan: Cek verifikasi email di sini
  if (!session.isVerified) {
    // Alihkan ke halaman /verify jika belum terverifikasi
    return <Navigate to="/verify" search={{ email: session.user.email }} />
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-64 border-r bg-gray-50 p-4 shrink-0 overflow-y-auto">
        <nav className="flex flex-col gap-2">
          <Link
            to="/"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200 font-semibold text-blue-600 border-b mb-2"
          >
            <SlidersHorizontalIcon className="h-4 w-4" />
            <span>{t('nav.filterTool')}</span>
          </Link>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200"
            activeOptions={{ exact: true }}
            activeProps={{ className: 'bg-gray-200 font-semibold' }}
          >
            <LayoutDashboardIcon className="h-4 w-4" />
            <span>{t('dashboard.overview')}</span>
          </Link>
          <Link
            to="/dashboard/collections"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200"
            activeProps={{ className: 'bg-gray-200 font-semibold' }}
          >
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCollections')}</span>
          </Link>
          <Link
            to="/dashboard/curriculums"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200"
            activeProps={{ className: 'bg-gray-200 font-semibold' }}
          >
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCurriculums')}</span>
          </Link>
          <Link
            to="/dashboard/settings"
            className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200"
            activeProps={{ className: 'bg-gray-200 font-semibold' }}
          >
            <SettingsIcon className="h-4 w-4" />
            <span>Account Settings</span>
          </Link>
          {session?.role === 'admin' && (
            <>
              <div className="mt-4 pt-4 border-t">
                <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Admin
                </h3>
              </div>
              <Link
                to="/dashboard/admin-users"
                className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200"
                activeProps={{ className: 'bg-gray-200 font-semibold' }}
              >
                <ShieldIcon className="h-4 w-4" />
                <span>{t('admin.sidebar.userManagement')}</span>
              </Link>
            </>
          )}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-6 bg-gray-100">
        {/* VerificationBanner sudah tidak ada lagi di sini */}
        <Outlet />
      </main>
    </div>
  )
}
