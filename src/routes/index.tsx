import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo, useEffect } from 'react'
import FilterPanel from '@/components/FilterPanel'
import ResultsPanel from '@/components/ResultsPanel'
import QueryBuilder, { type FilterMap } from '@/components/QueryBuilder'
import MobileFilterSheet from '@/components/MobileFilterSheet'
import { useDebounce } from '@/hooks/useDebounce'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
// Mungkin tidak perlu di sini, tapi di ResultsPanel
// import { Pagination } from '@/components/ui/pagination';

export const Route = createFileRoute('/')({
  component: Index,
})

function Index() {
  // ... (state filters, isStrict, debouncing tetap sama) ...
  const [filters, setFilters] = useState<{ include: FilterMap; exclude: FilterMap }>({
    include: new Map(),
    exclude: new Map(),
  });
  const [isStrict, setIsStrict] = useState(false);
  
  // Track debouncing state
  const [isDebouncing, setIsDebouncing] = useState(false);
  const debouncedFilters = useDebounce(filters, 500);

  // --- NEW: State for current page ---
  const [currentPage, setCurrentPage] = useState(1);

  // Update debouncing state when filters change
  useEffect(() => {
    setIsDebouncing(true);
    const timer = setTimeout(() => {
      setIsDebouncing(false);
    }, 500); // Match the debounce delay

    return () => clearTimeout(timer);
  }, [filters]);

  const { includeParams, excludeParams } = useMemo(() => {
    // ... (logika useMemo tetap sama) ...
    return {
      includeParams: Array.from(debouncedFilters.include.keys()),
      excludeParams: Array.from(debouncedFilters.exclude.keys()),
    }
  }, [debouncedFilters]);
  
  // --- NEW: Reset page to 1 when filters change ---
  useEffect(() => {
    setCurrentPage(1);
  }, [includeParams, excludeParams, isStrict]);


  // --- NEW: Responsive Logic ---
  const isDesktop = useMediaQuery("(min-width: 768px)") // md breakpoint

  if (isDesktop) {
    // --- DESKTOP LAYOUT ---
    return (
      <div className="flex flex-row" style={{ height: 'calc(100vh - 4rem)' }}>
        <aside className="w-[380px] border-r bg-gray-50 overflow-y-auto flex flex-col shrink-0"> {/* <-- TAMBAHKAN 'shrink-0' DI SINI */}
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <Label htmlFor="strict-mode-desktop">Mode Strict (Kecocokan Tepat)</Label>
              <Switch
                id="strict-mode-desktop"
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

        <div className="flex-grow flex flex-col">
          <QueryBuilder 
            includeMap={filters.include}
            excludeMap={filters.exclude}
            onMapChange={setFilters}
          />
          <main className="flex-grow overflow-y-auto bg-gray-100 p-4 scrollbar-gutter-stable"> {/* <-- TAMBAHKAN KELAS DI SINI */}
            <ResultsPanel 
              includeParams={includeParams}
              excludeParams={excludeParams}
              isStrict={isStrict}
              isDebouncing={isDebouncing}
              currentPage={currentPage}      // <-- Pass new state
              onPageChange={setCurrentPage} // <-- Pass setter function
            />
          </main>
        </div>
      </div>
    )
  }

  // --- MOBILE LAYOUT ---
  return (
    <div>
      <MobileFilterSheet 
        filters={filters}
        setFilters={setFilters}
        isStrict={isStrict}
        setIsStrict={setIsStrict}
      />
      <main className="bg-gray-100 p-4 scrollbar-gutter-stable"> {/* <-- TAMBAHKAN KELAS DI SINI JUGA */}
        <ResultsPanel 
          includeParams={includeParams}
          excludeParams={excludeParams}
          isStrict={isStrict}
          isDebouncing={isDebouncing}
          currentPage={currentPage}      // <-- Pass new state
          onPageChange={setCurrentPage} // <-- Pass setter function
        />
      </main>
    </div>
  )
}
