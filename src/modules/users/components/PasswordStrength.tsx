import {
  passwordStrength,
  unmetPasswordRules,
  type PasswordStrength as Strength,
} from '../utils/passwordRules'

const LEVEL: Record<
  Strength,
  { label: string; segments: number; bar: string; badge: string }
> = {
  debil: {
    label: 'Débil',
    segments: 1,
    bar: 'bg-rose-300',
    badge: 'bg-rose-100 text-rose-500',
  },
  media: {
    label: 'Media',
    segments: 2,
    bar: 'bg-amber-400',
    badge: 'bg-amber-100 text-amber-600',
  },
  fuerte: {
    label: 'Fuerte',
    segments: 3,
    bar: 'bg-emerald-400',
    badge: 'bg-emerald-100 text-emerald-600',
  },
}

export function PasswordStrength({ value }: { value: string }) {
  if (!value) return null

  const level = LEVEL[passwordStrength(value)]
  const pending = unmetPasswordRules(value)

  return (
    <div className="mt-2">
      <div className="flex gap-2" aria-hidden="true">
        {[0, 1, 2].map((segment) => (
          <span
            key={segment}
            className={`h-1 flex-1 rounded-full ${
              segment < level.segments ? level.bar : 'bg-stone-200'
            }`}
          />
        ))}
      </div>
      <span
        className={`mt-2 inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${level.badge}`}
      >
        {level.label}
      </span>
      {pending.length > 0 ? (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-red-500">
          {pending.map((rule) => (
            <li key={rule.id}>{rule.label}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
