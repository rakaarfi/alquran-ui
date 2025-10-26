import { useQuery } from '@tanstack/react-query'
import type { LearningUnit } from '@/types/api'
import VerseCard from './VerseCard'

interface ResultsPanelProps {
  includeParams: string[]
  excludeParams: string[]
  isStrict: boolean
}

async function fetchFilteredVerses({ includeParams, excludeParams, isStrict }: ResultsPanelProps): Promise<LearningUnit[]> {
  if (includeParams.length === 0 && excludeParams.length === 0) {
    return []
  }
  
  const params = new URLSearchParams()
  if (includeParams.length > 0) {
    params.append('include', includeParams.join(','))
  }
  if (excludeParams.length > 0) {
    params.append('exclude', excludeParams.join(','))
  }
  if (isStrict) {
    params.append('mode', 'strict')
  }

  const res = await fetch(`http://localhost:3000/api/v1/filter?${params.toString()}`)
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

export default function ResultsPanel({ includeParams, excludeParams, isStrict }: ResultsPanelProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['filteredVerses', { includeParams, excludeParams, isStrict }],
    queryFn: () => fetchFilteredVerses({ includeParams, excludeParams, isStrict }),
    placeholderData: (prevData) => prevData,
  })

  const hasActiveFilter = includeParams.length > 0 || excludeParams.length > 0;

  return (
    <div>
      {isLoading && <p>Mencari ayat...</p>}
      {isError && <p className="text-red-500">Error: {error.message}</p>}
      
      {data && data.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4">Ditemukan {data.length} ayat:</h3>
          {data.map(unit => (
            <VerseCard key={unit.id} unit={unit} />
          ))}
        </div>
      )}

      {data && data.length === 0 && hasActiveFilter && !isLoading && (
        <p>Tidak ada ayat yang cocok dengan filter yang dipilih.</p>
      )}

      {!hasActiveFilter && (
        <p>Pilih satu atau lebih aturan tajwid di panel kiri untuk memulai pencarian.</p>
      )}
    </div>
  )
}