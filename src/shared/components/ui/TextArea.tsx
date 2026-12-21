import { forwardRef, type TextareaHTMLAttributes } from 'react'

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  error?: boolean
}

const focusClasses =
  'focus:border-2 focus:border-amber-500 focus:ring-0'

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  function TextArea({ className = '', error = false, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={`min-h-28 w-full resize-y rounded-xl border bg-white px-4 py-3 text-[15px] text-stone-900 outline-none transition placeholder:text-stone-400 ${
          error ? '!border-red-400 focus:!border-red-500' : `border-stone-200 ${focusClasses}`
        } ${className}`}
        aria-invalid={error || undefined}
        {...props}
      />
    )
  },
)
