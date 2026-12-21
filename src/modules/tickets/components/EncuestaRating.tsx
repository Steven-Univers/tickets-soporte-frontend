type EncuestaRatingProps = {
  label: string
  value: number | null
  error?: string
  onChange: (value: number) => void
}

const RATINGS = [1, 2, 3, 4, 5] as const

export function EncuestaRating({
  label,
  value,
  error,
  onChange,
}: EncuestaRatingProps) {
  return (
    <fieldset className="flex w-full flex-col gap-2">
      <legend className="text-lg font-semibold tracking-wide text-stone-700">
        {label}
        <span className="ml-0.5 font-bold text-red-500" aria-hidden="true">
          *
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {RATINGS.map((rating) => {
          const selected = value === rating
          return (
            <button
              key={rating}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(rating)}
              className={`h-11 w-11 cursor-pointer rounded-xl border text-base font-semibold transition ${
                selected
                  ? 'border-amber-500 bg-amber-500 text-white'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-amber-500 hover:bg-amber-50'
              }`}
            >
              {rating}
            </button>
          )
        })}
      </div>
      {error ? (
        <span className="text-sm text-red-500" role="alert">
          {error}
        </span>
      ) : null}
    </fieldset>
  )
}
