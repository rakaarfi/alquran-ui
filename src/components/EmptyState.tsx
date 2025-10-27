import { SearchIcon, InboxIcon } from 'lucide-react'

interface EmptyStateProps {
  type: 'initial' | 'no-results'
}

export default function EmptyState({ type }: EmptyStateProps) {
  const messages = {
    initial: {
      icon: <SearchIcon className="h-12 w-12 text-gray-400" />,
      title: "Mulai Pencarian Anda",
      description: "Pilih satu atau lebih aturan tajwid di panel kiri untuk melihat ayat-ayat yang relevan.",
    },
    'no-results': {
      icon: <InboxIcon className="h-12 w-12 text-gray-400" />,
      title: "Tidak Ada Hasil Ditemukan",
      description: "Coba ubah atau sederhanakan kombinasi filter Anda untuk menemukan hasil.",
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