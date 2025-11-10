import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { LightbulbIcon, PlusCircleIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function InfoCard() {
  const { t } = useTranslation()

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
      <div className="flex items-center">
        <LightbulbIcon className="h-5 w-5 text-blue-600 mr-3" />
        <p className="text-sm text-blue-800">
          {t('collection.detail.infoCard.text')}
        </p>
      </div>
      <Button asChild size="sm">
        <Link to="/app">
          <PlusCircleIcon className="h-4 w-4 mr-2" />
          {t('collection.detail.infoCard.cta')}
        </Link>
      </Button>
    </div>
  )
}
