import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import FilterPanel from '@/components/FilterPanel'
import ResultsPanel from '@/components/ResultsPanel'
import QueryBuilder, { type FilterMap } from '@/components/QueryBuilder'
import { useDebounce } from '@/hooks/useDebounce'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'


export const Route = createFileRoute('/')({
  component: Index,
})

function Index() {
  const [filters, setFilters] = useState<{ include: FilterMap; exclude: FilterMap }>({
    include: new Map(),
    exclude: new Map(),
  })
  const [isStrict, setIsStrict] = useState(false)
  
  const debouncedFilters = useDebounce(filters, 500)
  
  // --- NEW: Detect if we are in the debounce waiting period ---
  const isDebouncing = useMemo(() => {
    return (
      JSON.stringify(Array.from(filters.include.keys())) !== JSON.stringify(Array.from(debouncedFilters.include.keys())) ||
      JSON.stringify(Array.from(filters.exclude.keys())) !== JSON.stringify(Array.from(debouncedFilters.exclude.keys()))
    );
  }, [filters, debouncedFilters]);

  const { includeParams, excludeParams } = useMemo(() => {
    return {
      includeParams: Array.from(debouncedFilters.include.keys()),
      excludeParams: Array.from(debouncedFilters.exclude.keys()),
    }
  }, [debouncedFilters])

  return (
    <div className="flex flex-row" style={{ height: 'calc(100vh - 4rem)' }}>
      <aside className="w-1/3 border-r bg-gray-50 overflow-y-auto flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <Label htmlFor="strict-mode">Mode Strict (Kecocokan Tepat)</Label>
            <Switch
              id="strict-mode"
              checked={isStrict}
              onCheckedChange={setIsStrict}
            />
          </div>
        </div>
        <div className="flex-grow overflow-y-auto p-4">
          <FilterPanel 
            includeMap={filters.include}
            excludeMap={filters.exclude}
            onMapChange={setFilters}
          />
        </div>
      </aside>

      <div className="w-2/3 flex flex-col">
        <QueryBuilder 
          includeMap={filters.include}
          excludeMap={filters.exclude}
          onMapChange={setFilters}
        />
        <main className="flex-grow overflow-y-auto bg-gray-100 p-4">
          <ResultsPanel 
            includeParams={includeParams}
            excludeParams={excludeParams}
            isStrict={isStrict}
            isDebouncing={isDebouncing} // <-- PASS THE NEW PROP
          />
        </main>
      </div>
    </div>
  )
}
