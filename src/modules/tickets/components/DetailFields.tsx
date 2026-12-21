const fieldClass =
  'w-full cursor-default rounded-xl border border-stone-200 bg-white text-base text-stone-800 shadow-[0_4px_14px_rgba(28,25,23,0.12)]'

export function DetailReadField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <span className="text-base font-semibold text-neutral-900">{label}</span>
      <div className={`${fieldClass} flex h-12 items-center px-4`}>{value}</div>
    </div>
  )
}

export function DetailReadArea({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <span className="text-base font-semibold text-neutral-900">{label}</span>
      <div
        className={`${fieldClass} min-h-38 px-4 py-3 leading-relaxed whitespace-pre-wrap`}
      >
        {value}
      </div>
    </div>
  )
}
