import { createFileRoute, Link, Outlet, Navigate } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import { BookMarkedIcon, LayoutDashboardIcon, SlidersHorizontalIcon, ShieldIcon, SettingsIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { VerificationBanner } from '@/components/VerificationBanner'
import { Loader2 } from 'lucide-react'

export const Route = createFileRoute('/dashboard')({
  component: DashboardLayout,
})

function DashboardLayout() {
  const { t } = useTranslation();
  // PERUBAHAN UTAMA: Kita hanya butuh session dan isHydrated di sini
  const { session, isHydrated } = useAuth();

  // 1. Selama hidrasi, tampilkan loader. Ini mencegah redirect prematur.
  if (!isHydrated) {
    return (
      <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // 2. Setelah hidrasi selesai, jika tidak ada sesi, redirect. Ini adalah proteksi rute.
  if (!session) {
    return <Navigate to="/login" search={{ redirect: location.pathname }} />;
  }

  // 3. Jika sesi ada, render layout lengkap dengan Outlet.
  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-64 border-r bg-gray-50 p-4 shrink-0 overflow-y-auto">
        <nav className="flex flex-col gap-2">
          <Link to="/" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200 font-semibold text-blue-600 border-b mb-2">
            <SlidersHorizontalIcon className="h-4 w-4" />
            <span>{t('nav.filterTool')}</span>
          </Link>
          <Link to="/dashboard" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeOptions={{ exact: true }} activeProps={{ className: 'bg-gray-200 font-semibold' }}>
            <LayoutDashboardIcon className="h-4 w-4" />
            <span>{t('dashboard.overview')}</span>
          </Link>
          <Link to="/dashboard/collections" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeProps={{ className: 'bg-gray-200 font-semibold' }}>
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCollections')}</span>
          </Link>
          <Link to="/dashboard/curriculums" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeProps={{ className: 'bg-gray-200 font-semibold' }}>
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCurriculums')}</span>
          </Link>
          <Link to="/dashboard/settings" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeProps={{ className: 'bg-gray-200 font-semibold' }}>
            <SettingsIcon className="h-4 w-4" />
            <span>Account Settings</span>
          </Link>
          {session?.role === 'admin' && (
            <>
              <div className="mt-4 pt-4 border-t"><h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin</h3></div>
              <Link to="/dashboard/admin-users" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeProps={{ className: 'bg-gray-200 font-semibold' }}><ShieldIcon className="h-4 w-4" /><span>{t('admin.sidebar.userManagement')}</span></Link>
            </>
          )}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-6 bg-gray-100">
        <VerificationBanner />
        <Outlet />
      </main>
    </div>
  )
}