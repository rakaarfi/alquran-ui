import { useQuery } from '@tanstack/react-query'
import type { PaginatedApiResponse } from '@/types/api'
import VerseCard from './VerseCard'
import { cn } from '@/lib/utils'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

interface ResultsPanelProps {
  includeParams: string[]
  excludeParams: string[]
  isStrict: boolean
  isDebouncing?: boolean // Optional, jika masih digunakan
  currentPage: number
  onPageChange: (page: number) => void
}

async function fetchFilteredVerses({ includeParams, excludeParams, isStrict, currentPage }: Omit<ResultsPanelProps, 'onPageChange'>): Promise<PaginatedApiResponse> {
  if (includeParams.length === 0 && excludeParams.length === 0) {
    return { data: [], meta: { total_items: 0, total_pages: 0, current_page: 1, per_page: 20 } }
  }
  
  const params = new URLSearchParams()
  if (includeParams.length > 0) params.append('include', includeParams.join(','))
  if (excludeParams.length > 0) params.append('exclude', excludeParams.join(','))
  if (isStrict) params.append('mode', 'strict')
  params.append('page', currentPage.toString())
  params.append('limit', '10') // Let's set a fixed limit of 10 per page

  const res = await fetch(`http://localhost:3000/api/v1/filter?${params.toString()}`)
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

export default function ResultsPanel({ includeParams, excludeParams, isStrict, isDebouncing, currentPage, onPageChange }: ResultsPanelProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['filteredVerses', { includeParams, excludeParams, isStrict, currentPage }],
    queryFn: () => fetchFilteredVerses({ includeParams, excludeParams, isStrict, currentPage }),
    placeholderData: (prevData) => prevData,
  })

  const hasActiveFilter = includeParams.length > 0 || excludeParams.length > 0;
  const showLoading = isLoading || isDebouncing;

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (data?.meta.total_pages ?? 0)) {
      onPageChange(newPage);
    }
  }

  return (
    <div className={cn("relative", isDebouncing && "opacity-50 transition-opacity duration-300")}>
      {/* ... (Loading, Error, and Message states) ... */}

      {isError && <p className="text-red-500">Error: {error.message}</p>}
      
      {showLoading && !isError && <p>Memperbarui hasil...</p>}

      {!showLoading && !isError && data && data.data.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4">Ditemukan {data.meta.total_items} ayat:</h3>
          {data.data.map(unit => (
            <VerseCard 
              key={unit.id} 
              unit={unit} 
              activeFilters={includeParams} // <-- TERUSKAN PROP BARU INI
            />
          ))}
          
          {/* --- NEW: Pagination Component --- */}
          <div className="mt-6">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); handlePageChange(currentPage - 1) }}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                  />
                </PaginationItem>

                {/* Simplified page numbers for now */}
                <PaginationItem>
                  <PaginationLink href="#" isActive>
                    {currentPage}
                  </PaginationLink>
                </PaginationItem>
                {data.meta.total_pages > currentPage && (
                  <PaginationItem>
                    <PaginationLink href="#" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1) }}>
                      {currentPage + 1}
                    </PaginationLink>
                  </PaginationItem>
                )}
                {data.meta.total_pages > currentPage + 2 && (
                   <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
                 {data.meta.total_pages > currentPage + 1 && data.meta.total_pages !== currentPage +1 && (
                  <PaginationItem>
                    <PaginationLink href="#" onClick={(e) => { e.preventDefault(); handlePageChange(data.meta.total_pages) }}>
                      {data.meta.total_pages}
                    </PaginationLink>
                  </PaginationItem>
                )}

                <PaginationItem>
                  <PaginationNext 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1) }}
                    className={currentPage === data.meta.total_pages ? 'pointer-events-none opacity-50' : ''}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      )}
      
      {!showLoading && !isError && data && data.data.length === 0 && hasActiveFilter && (
        <p>Tidak ada ayat yang cocok dengan filter yang dipilih.</p>
      )}

      {!hasActiveFilter && !isError && (
        <p>Pilih satu atau lebih aturan tajwid di panel kiri untuk memulai pencarian.</p>
      )}
    </div>
  )
}