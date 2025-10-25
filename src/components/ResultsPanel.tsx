import { useQuery } from '@tanstack/react-query'
import type { LearningUnit } from '@/types/api'
import VerseCard from './VerseCard'

interface ResultsPanelProps {
  selectedRules: string[]
  // Nanti kita akan tambahkan selectedGroups, excludeRules, dan mode
}

async function fetchFilteredVerses(rules: string[]): Promise<LearningUnit[]> {
  if (rules.length === 0) {
    return [] // Don't call API if no rules are selected
  }
  
  const params = new URLSearchParams()
  params.append('include', rules.join(','))

  // Nanti kita tambahkan exclude dan mode di sini

  const res = await fetch(`http://localhost:3000/api/v1/filter?${params.toString()}`)
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

export default function ResultsPanel({ selectedRules }: ResultsPanelProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['filteredVerses', selectedRules], // The query re-runs when selectedRules changes
    queryFn: () => fetchFilteredVerses(selectedRules),
  })

  return (
    <div>
      {isLoading && <p>Searching for verses...</p>}
      {isError && <p className="text-red-500">Error: {error.message}</p>}
      
      {data && data.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4">Ditemukan {data.length} ayat:</h3>
          {data.map(unit => (
            <VerseCard key={unit.id} unit={unit} />
          ))}
        </div>
      )}

      {data && data.length === 0 && selectedRules.length > 0 && (
        <p>Tidak ada ayat yang cocok dengan filter yang dipilih.</p>
      )}

      {selectedRules.length === 0 && (
        <p>Pilih satu atau lebih aturan tajwid di panel kiri untuk memulai pencarian.</p>
      )}
    </div>
  )
}