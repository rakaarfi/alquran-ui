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

export const Route = createFileRoute('/_auth/dashboard/')({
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
    enabled: !!session,
  })

  if (loading || !session) {
    return <div>{t('dashboard.loadingSession')}</div>
  }

  const curriculumCount = curriculums?.length || 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{t('dashboard.overview')}</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {t('dashboard.welcome')}
          <span className="font-semibold">{session.user.email}</span>!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Curriculums Stats / Empty State */}
        {curriculumCount > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>{t('dashboard.stats.title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BookMarkedIcon className="h-6 w-6 text-muted-foreground" />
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
        ) : (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle>{t('dashboard.empty.curriculums.title')}</CardTitle>
              <CardDescription>
                {t('dashboard.empty.curriculums.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center text-center py-6">
                <BookMarkedIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  {t('dashboard.empty.curriculums.hint')}
                </p>
                <Button asChild>
                  <Link to="/app">
                    <SlidersHorizontalIcon className="mr-2 h-4 w-4" />
                    {t('dashboard.empty.curriculums.cta')}
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Access */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.quickAccess.title')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button asChild className="w-full">
              <Link to="/dashboard/curriculums/new">
                <PlusCircleIcon className="mr-2 h-4 w-4" />
                {t('dashboard.quickAccess.newCurriculum')}
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full">
              <Link to="/app">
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
