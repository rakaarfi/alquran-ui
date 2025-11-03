import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router'
import { CheckCircle2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface UpgradeModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  featureName: string
}

export function UpgradeModal({
  isOpen,
  onOpenChange,
  featureName,
}: UpgradeModalProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t('upgradeModal.title', { feature: featureName })}
          </DialogTitle>
          <DialogDescription>{t('upgradeModal.description')}</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <h4 className="font-semibold mb-3">
            {t('upgradeModal.proFeaturesTitle')}
          </h4>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />{' '}
              {t('upgradeModal.feature1')}
            </li>
            <li className="flex items-start">
              <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />{' '}
              {t('upgradeModal.feature2')}
            </li>
            <li className="flex items-start">
              <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />{' '}
              {t('upgradeModal.feature3')}
            </li>
            <li className="flex items-start">
              <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />{' '}
              {t('upgradeModal.feature4')}
            </li>
          </ul>
        </div>
        <DialogFooter>
          <Button asChild className="w-full">
            <Link to="/pricing">
              {t('upgradeModal.cta')}
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
