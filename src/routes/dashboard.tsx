import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router'
import { toSession } from '@/api/kratos'
import { BookMarkedIcon, LayoutDashboardIcon, SlidersHorizontalIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    try {
      await toSession();
    } catch {
      throw redirect({ to: '/login' });
    }
  },
  component: DashboardLayout,
})

function DashboardLayout() {
  const { t } = useTranslation();
  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-64 border-r bg-gray-50 p-4">
        <nav className="flex flex-col gap-2">
          <Link to="/" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200 font-semibold text-blue-600 border-b mb-2">
            <SlidersHorizontalIcon className="h-4 w-4" />
            <span>{t('nav.filterTool')}</span>
          </Link>
          <Link to="/dashboard" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeProps={{ className: 'bg-gray-200 font-semibold' }}>
            <LayoutDashboardIcon className="h-4 w-4" />
            <span>{t('dashboard.overview')}</span>
          </Link>
          <Link to="/dashboard/curriculums" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeProps={{ className: 'bg-gray-200 font-semibold' }}>
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCurriculums')}</span>
          </Link>
          <Link to="/dashboard/collections" className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-200" activeProps={{ className: 'bg-gray-200 font-semibold' }}>
            <BookMarkedIcon className="h-4 w-4" />
            <span>{t('dashboard.myCollections')}</span>
          </Link>
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-6 bg-gray-100">
        <Outlet />
      </main>
    </div>
  )
}