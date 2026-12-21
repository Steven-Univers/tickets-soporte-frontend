import { Skeleton } from '@/shared'

export function DetailPageSkeleton() {
  return (
    <div className="mx-auto mt-10 w-full max-w-xl rounded-2xl border border-gray-200 bg-white px-9 py-8 shadow-[0_10px_30px_rgba(28,25,23,0.08)]">
      <Skeleton className="aspect-[2.2/1] w-full rounded-2xl" />
      <Skeleton className="mt-9 h-4 w-32" />
      <Skeleton className="mt-3 h-10 w-full" />
      <Skeleton className="mt-6 h-4 w-28" />
      <Skeleton className="mt-3 h-24 w-full" />
      <div className="mt-9 flex justify-center gap-3">
        <Skeleton className="h-11 w-32 rounded-xl" />
        <Skeleton className="h-11 w-36 rounded-xl" />
      </div>
    </div>
  )
}
