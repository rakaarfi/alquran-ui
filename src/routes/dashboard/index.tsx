import { createFileRoute, Link } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum } from '@/types/api'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  BookMarkedIcon,
  PlusCircleIcon,
  SlidersHorizontalIcon,
} from 'lucide-react'

export const Route = createFileRoute('/dashboard/')({
  component: DashboardIndex,
})

const getCurriculums = (): Promise<Curriculum[]> =>
  authenticatedFetch('/curriculums')

function DashboardIndex() {
  const { session, loading } = useAuth()
  const { t } = useTranslation()

  const { data: curriculums } = useQuery({
    queryKey: ['curriculums'],
    queryFn: getCurriculums,
    enabled: !!session, // Hanya berjalan jika sudah login
  })

  if (loading || !session) {
    return <div>Loading session...</div>
  }

  const curriculumCount = curriculums?.length || 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{t('dashboard.overview')}</h1>
        <p className="mt-2 text-lg text-gray-600">
          {t('dashboard.welcome')}
          {/* PERUBAHAN DI SINI: Menggunakan `session.user.email` secara langsung */}
          <span className="font-semibold">{session.user.email}</span>!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Kartu Statistik */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.stats.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookMarkedIcon className="h-6 w-6 text-gray-500" />
                <p>
                  {t('dashboard.stats.totalCurriculums', {
                    count: curriculumCount,
                  })}
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link to="/dashboard/curriculums">
                  {t('dashboard.stats.viewAll')}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Kartu Akses Cepat */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.quickAccess.title')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row gap-4">
            <Button asChild className="w-full">
              <Link to="/dashboard/curriculums/new">
                <PlusCircleIcon className="mr-2 h-4 w-4" />
                {t('dashboard.quickAccess.newCurriculum')}
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full">
              <Link to="/">
                <SlidersHorizontalIcon className="mr-2 h-4 w-4" />
                {t('dashboard.quickAccess.goToFilter')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
