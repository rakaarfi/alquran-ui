import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'
import { FilterIcon, PlusSquareIcon, SaveIcon } from 'lucide-react'

interface OnboardingModalProps {
  isOpen: boolean
  onClose: () => void
}

const FeatureStep = ({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) => (
  <div className="flex items-start gap-4">
    <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-lg bg-primary/10">
      <Icon className="h-6 w-6 text-primary" />
    </div>
    <div>
      <h4 className="font-semibold">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  </div>
)

export function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent showCloseButton={true}>
        <DialogHeader>
          <DialogTitle>{t('onboarding.title', 'Welcome to the Filter Tool!')}</DialogTitle>
          <DialogDescription>
            {t('onboarding.description', 'Here is a quick guide to get you started on creating your own learning materials.')}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6">
          <FeatureStep
            icon={FilterIcon}
            title={t('onboarding.step1.title', '1. Find Verses')}
            description={t('onboarding.step1.description', 'Use the left panel to filter verses based on specific Tajwid rules.')}
          />
          <FeatureStep
            icon={PlusSquareIcon}
            title={t('onboarding.step2.title', '2. Collect Examples')}
            description={t('onboarding.step2.description', 'Click the "+" button on any verse to add it to your temporary Staging Area.')}
          />
          <FeatureStep
            icon={SaveIcon}
            title={t('onboarding.step3.title', '3. Save & Use')}
            description={t('onboarding.step3.description', 'Save your staged verses into a permanent Collection to organize, share, or export.')}
          />
        </div>
        <DialogFooter>
          <Button onClick={onClose} className="w-full">
            {t('onboarding.cta', 'Get Started')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
