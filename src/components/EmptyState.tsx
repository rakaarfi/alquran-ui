import { SearchIcon, InboxIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'

interface EmptyStateProps {
  type: 'initial' | 'no-results'
}

export default function EmptyState({ type }: EmptyStateProps) {
  const { t } = useTranslation()
  const { session } = useAuth()

  // Instructional steps for initial state
  const initialDescription = (
    <div className="mt-4 text-sm text-muted-foreground space-y-3 max-w-md">
      <div className="flex items-start gap-3">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
          1
        </div>
        <p className="text-left">
          {t('resultsPanel.initialStep1', 'Select tajwid rules from the left panel')}
        </p>
      </div>
      <div className="flex items-start gap-3">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
          2
        </div>
        <p className="text-left">
          {t('resultsPanel.initialStep2', 'Verses with those rules will appear here')}
        </p>
      </div>
      {session && (
        <div className="flex items-start gap-3">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
            3
          </div>
          <p className="text-left">
            {t('resultsPanel.initialStep3', 'Click + to save verses to your staging area')}
          </p>
        </div>
      )}
    </div>
  )

  const messages = {
    initial: {
      icon: <SearchIcon className="h-12 w-12 text-muted-foreground" />,
      title: t('resultsPanel.initialTitle'),
      description: initialDescription,
    },
    'no-results': {
      icon: <InboxIcon className="h-12 w-12 text-muted-foreground" />,
      title: t('resultsPanel.noResultsTitle'),
      description: (
        <p className="mt-1 text-sm text-muted-foreground">
          {t('resultsPanel.noResultsDescription')}
        </p>
      ),
    },
  }

  const message = messages[type]

  return (
    <div className="flex flex-col items-center justify-center h-full text-center mt-16">
      {message.icon}
      <h3 className="mt-4 text-lg font-semibold text-foreground">{message.title}</h3>
      {message.description}
    </div>
  )
}