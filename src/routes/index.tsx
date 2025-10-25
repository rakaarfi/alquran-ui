import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import FilterPanel from '@/components/FilterPanel'
import ResultsPanel from '@/components/ResultsPanel'
import { useDebounce } from '@/hooks/useDebounce'

export const Route = createFileRoute('/')({
  component: Index,
})

function Index() {
  const [selectedRules, setSelectedRules] = useState<Set<string>>(new Set())
  
  // Debounce the selected rules to avoid excessive API calls
  const debouncedRules = useDebounce(Array.from(selectedRules), 500)

  return (
    <div className="flex flex-row" style={{ height: 'calc(100vh - 4rem)' }}>
      {/* Filter Panel (Left Column) */}
      <aside className="w-1/3 p-4 border-r bg-gray-50 overflow-y-auto">
        <FilterPanel 
          selectedRules={selectedRules} 
          onSelectionChange={setSelectedRules} 
        />
      </aside>

      {/* Results Panel (Right Column) */}
      <main className="w-2/3 p-4 overflow-y-auto bg-gray-100">
        <ResultsPanel selectedRules={debouncedRules} />
      </main>
    </div>
  )
}
