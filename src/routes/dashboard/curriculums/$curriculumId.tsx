import { createFileRoute } from '@tanstack/react-router'

// Rute dinamis menggunakan sintaks '$' untuk parameter
export const Route = createFileRoute('/dashboard/curriculums/$curriculumId')({
  component: CurriculumDetailPage,
})

function CurriculumDetailPage() {
  // Dapatkan parameter 'curriculumId' dari URL
  const { curriculumId } = Route.useParams()

  return (
    <div>
      <h1 className="text-3xl font-bold">Curriculum Details</h1>
      <p className="mt-4">
        Details for curriculum with ID: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{curriculumId}</span>
      </p>
      {/* Di sini nanti kita akan fetch dan tampilkan detail kurikulum & levelnya */}
    </div>
  )
}