import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { FilterIcon, PlusCircleIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function EmptyStateWithGuide() {
  const { t } = useTranslation()

  return (
    <div className="text-center py-12 px-6 border-2 border-dashed rounded-lg bg-muted/30">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
        <FilterIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-semibold text-foreground">
        {t('collection.detail.guide.title')}
      </h3>
      <div className="mt-6 text-left max-w-md mx-auto space-y-4 text-muted-foreground">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 font-bold text-blue-600">1.</div>
          <p>{t('collection.detail.guide.step1')}</p>
        </div>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 font-bold text-blue-600">2.</div>
          <p
            dangerouslySetInnerHTML={{
              __html: t('collection.detail.guide.step2'),
            }}
          />
        </div>
      </div>
      <Button asChild className="mt-8">
        <Link to="/app">{t('collection.detail.empty.cta')}</Link>
      </Button>
    </div>
  )
}
