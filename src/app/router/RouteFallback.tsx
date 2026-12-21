import { Skeleton } from '@/shared'

export function RouteFallback() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white px-6" aria-busy="true">
      <div className="w-full max-w-md space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="mt-4 h-40 w-full rounded-2xl" />
      </div>
    </div>
  )
}
