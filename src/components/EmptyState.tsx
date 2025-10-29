import { SearchIcon, InboxIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next';

interface EmptyStateProps {
  type: 'initial' | 'no-results'
}

export default function EmptyState({ type }: EmptyStateProps) {
  const { t } = useTranslation();

  const messages = {
    initial: {
      icon: <SearchIcon className="h-12 w-12 text-gray-400" />,
      title: t('resultsPanel.initialTitle'),
      description: t('resultsPanel.initialDescription'),
    },
    'no-results': {
      icon: <InboxIcon className="h-12 w-12 text-gray-400" />,
      title: t('resultsPanel.noResultsTitle'),
      description: t('resultsPanel.noResultsDescription'),
    },
  }

  const message = messages[type];

  return (
    <div className="flex flex-col items-center justify-center h-full text-center mt-16">
      {message.icon}
      <h3 className="mt-4 text-lg font-semibold text-gray-800">{message.title}</h3>
      <p className="mt-1 text-sm text-gray-500">{message.description}</p>
    </div>
  )
}