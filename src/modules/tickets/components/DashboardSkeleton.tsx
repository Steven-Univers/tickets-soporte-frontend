import { Skeleton } from '@/shared'

const cardClass =
  'rounded-2xl border border-gray-100 bg-white shadow-[0_8px_24px_rgba(28,25,23,0.05)]'

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <section className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <article key={index} className={`${cardClass} flex items-center gap-4 px-5 py-4`}>
            <Skeleton className="h-12 w-12 rounded-2xl" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-2 h-8 w-16" />
              <Skeleton className="mt-2 h-3 w-36" />
            </div>
          </article>
        ))}
      </section>

      <section className="mt-4 grid items-stretch gap-4 xl:grid-cols-3">
        <article className={`${cardClass} flex h-full flex-col p-5 xl:col-span-2`}>
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-2 h-4 w-52" />
          <div className="mt-6 grid flex-1 items-center gap-6 sm:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)]">
            <Skeleton className="mx-auto h-52 w-52 rounded-full" />
            <div className="space-y-3">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-4 w-full" />
              ))}
            </div>
          </div>
        </article>
        <article className={`${cardClass} flex h-full flex-col p-5`}>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-4 w-44" />
          <Skeleton className="mt-4 min-h-64 w-full flex-1" />
        </article>
      </section>

      <section className={`${cardClass} mt-4 p-5`}>
        <Skeleton className="h-5 w-52" />
        <Skeleton className="mt-2 h-4 w-64" />
        <Skeleton className="mt-4 h-56 w-full" />
      </section>
    </div>
  )
}
