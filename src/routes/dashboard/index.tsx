import { createFileRoute } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/dashboard/')({
    component: DashboardIndex,
})

function DashboardIndex() {
  const { session, loading } = useAuth()
  const { t } = useTranslation()
  
  if (loading || !session) {
    return <div>Loading session...</div>
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">{t('dashboard.overview')}</h1>
      <p className="mt-4">
        {t('dashboard.welcome')}
        <span className="font-semibold">
          {session.identity.traits.email}
        </span>
        !
      </p>
      
      <h2 className="text-lg font-semibold mt-6 mb-2">{t('dashboard.sessionDetails')}</h2>
      <pre className="p-4 bg-gray-100 rounded-md overflow-x-auto text-sm">
        {JSON.stringify(session, null, 2)}
      </pre>
    </div>
  )
}