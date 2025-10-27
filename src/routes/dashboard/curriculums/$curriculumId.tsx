import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum, TajwidRule } from '@/types/api'
import { humanizeRuleName } from '@/lib/utils'

export const Route = createFileRoute('/dashboard/curriculums/$curriculumId')({
  component: CurriculumDetailPage,
})

// Fetcher untuk detail kurikulum
const getCurriculumDetails = (id: string): Promise<Curriculum> => {
    return authenticatedFetch(`/curriculums/${id}`);
}

// Fetcher untuk semua aturan tajwid (akan kita gunakan sebagai kamus)
const getAllTajwidRules = (): Promise<TajwidRule[]> => {
    return authenticatedFetch('/rules'); // Endpoint ini sudah ada dan tidak dilindungi
}


function CurriculumDetailPage() {
  const { curriculumId } = Route.useParams()

  // Query 1: Ambil detail kurikulum
  const { 
    data: curriculum, 
    isLoading: isLoadingCurriculum, 
    isError: isErrorCurriculum, 
    error: curriculumError 
  } = useQuery({
    queryKey: ['curriculum', curriculumId],
    queryFn: () => getCurriculumDetails(curriculumId),
  })

  // Query 2: Ambil semua aturan tajwid
  const { data: allRules, isLoading: isLoadingRules } = useQuery({
    queryKey: ['allTajwidRules'],
    queryFn: getAllTajwidRules,
    // Data ini jarang berubah, jadi kita bisa set staleTime yang lama
    staleTime: 1000 * 60 * 5, // 5 menit
  })

  // Buat map untuk lookup nama aturan yang efisien
  const ruleIdToNameMap = new Map<number, string>();
  if (allRules) {
      allRules.forEach(rule => {
          ruleIdToNameMap.set(rule.id, rule.rule_name);
      });
  }

  if (isLoadingCurriculum || isLoadingRules) {
    return <div>Loading details...</div>
  }

  if (isErrorCurriculum) {
    return <p className="text-red-500">Error: {curriculumError.message}</p>
  }
  
  if (!curriculum) {
    return <p>Curriculum not found.</p>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{curriculum.name}</h1>
        <p className="text-lg text-gray-600 mt-1">{curriculum.description}</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">Levels</h2>
        {curriculum.levels && curriculum.levels.length > 0 ? (
          curriculum.levels.map(level => (
            <div key={level.id} className="border rounded-lg bg-white shadow-sm overflow-hidden">
              <div className="p-4 border-b">
                <h3 className="text-lg font-semibold">Level {level.level_order}: {level.name}</h3>
                {level.description && <p className="text-gray-600 text-sm mt-1">{level.description}</p>}
              </div>
              <div className="p-4">
                <h4 className="font-semibold mb-2">Targeted Rules:</h4>
                {level.rules.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {level.rules.map(ruleId => (
                      <span key={ruleId} className="text-xs bg-gray-100 border rounded-full px-3 py-1">
                        {humanizeRuleName(ruleIdToNameMap.get(ruleId) || `Rule ID: ${ruleId}`)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No specific rules targeted for this level.</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>No levels have been added to this curriculum yet.</p>
        )}
      </div>
    </div>
  )
}