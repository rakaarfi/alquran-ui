import { Skeleton } from "@/components/ui/skeleton"

export default function VerseCardSkeleton() {
  return (
    <div className="border rounded-lg p-4 mb-4 bg-white shadow-sm">
      <div className="mb-3 pb-2 border-b">
        <Skeleton className="h-5 w-48" />
      </div>
      
      <div className="space-y-2 mb-4">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-3/4" />
      </div>
      
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-28 rounded-full" />
      </div>
    </div>
  )
}