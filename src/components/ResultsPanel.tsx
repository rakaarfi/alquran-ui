import { useQuery } from '@tanstack/react-query'
import type { LearningUnit } from '@/types/api'
import VerseCard from './VerseCard'
import { cn } from '@/lib/utils' // <-- IMPORT cn UTILITY

interface ResultsPanelProps {
  includeParams: string[]
  excludeParams: string[]
  isStrict: boolean
  isDebouncing: boolean // <-- RECEIVE THE NEW PROP
}

interface FetchFilteredVersesParams {
  includeParams: string[]
  excludeParams: string[]
  isStrict: boolean
}

async function fetchFilteredVerses({ includeParams, excludeParams, isStrict }: FetchFilteredVersesParams): Promise<LearningUnit[]> {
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

export default function ResultsPanel({ includeParams, excludeParams, isStrict, isDebouncing }: ResultsPanelProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['filteredVerses', { includeParams, excludeParams, isStrict }],
    queryFn: () => fetchFilteredVerses({ includeParams, excludeParams, isStrict }),
    placeholderData: (prevData) => prevData,
  })

  const hasActiveFilter = includeParams.length > 0 || excludeParams.length > 0;

  // --- NEW: Combine loading states ---
  const showLoading = isLoading || isDebouncing;

  return (
    <div className={cn(
      "relative", // Needed for spinner overlay if we add one later
      isDebouncing && "opacity-50 transition-opacity duration-300"
    )}>
      {isError && <p className="text-red-500">Error: {error.message}</p>}
      
      {showLoading && !isError && <p>Memperbarui hasil...</p>}

      {!showLoading && !isError && data && data.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4">Ditemukan {data.length} ayat:</h3>
          {data.map(unit => (
            <VerseCard key={unit.id} unit={unit} />
          ))}
        </div>
      )}
      
      {!showLoading && !isError && data && data.length === 0 && hasActiveFilter && (
        <p>Tidak ada ayat yang cocok dengan filter yang dipilih.</p>
      )}

      {!hasActiveFilter && !isError && (
        <p>Pilih satu atau lebih aturan tajwid di panel kiri untuk memulai pencarian.</p>
      )}
    </div>
  )
}