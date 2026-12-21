import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { ChevronDown } from 'lucide-react'

export type DropdownOption<T extends string = string> = {
  value: T
  label: string
}

type DropdownProps<T extends string = string> = {
  options: Array<DropdownOption<T> | T>
  value: T | ''
  onChange: (value: T) => void
  placeholder?: string
  error?: boolean
  disabled?: boolean
  readOnly?: boolean
  name?: string
  id?: string
  className?: string
}

function normalizeOption<T extends string>(
  option: DropdownOption<T> | T,
): DropdownOption<T> {
  return typeof option === 'string' ? { value: option, label: option } : option
}

export function Dropdown<T extends string = string>({
  options,
  value,
  onChange,
  placeholder = 'Selecciona una opción',
  error = false,
  disabled = false,
  readOnly = false,
  name,
  id,
  className = '',
}: DropdownProps<T>) {
  const locked = disabled || readOnly
  const generatedId = useId()
  const listboxId = `${id ?? generatedId}-listbox`
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const items = useMemo(() => options.map(normalizeOption), [options])
  const selected = items.find((item) => item.value === value)
  const selectedIndex = items.findIndex((item) => item.value === value)

  useEffect(() => {
    if (!open) return

    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const openMenu = (highlightSelection = false) => {
    if (locked) return
    setOpen(true)
    setActiveIndex(
      highlightSelection ? (selectedIndex >= 0 ? selectedIndex : 0) : selectedIndex,
    )
  }

  const closeMenu = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const selectValue = (next: T) => {
    onChange(next)
    closeMenu()
  }

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (locked) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openMenu(true)
        return
      }
      setActiveIndex((current) => {
        if (items.length === 0) return -1
        if (event.key === 'ArrowDown') {
          return current < items.length - 1 ? current + 1 : 0
        }
        return current > 0 ? current - 1 : items.length - 1
      })
      return
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) {
        openMenu(true)
        return
      }
      const item = items[activeIndex]
      if (item) selectValue(item.value)
      return
    }

    if (event.key === 'Escape' && open) {
      event.preventDefault()
      closeMenu()
    }
  }

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={readOnly ? false : open}
        aria-controls={listboxId}
        aria-readonly={readOnly || undefined}
        aria-invalid={error || undefined}
        onClick={() => {
          if (locked) return
          if (open) closeMenu()
          else openMenu()
        }}
        onKeyDown={onTriggerKeyDown}
        className={`flex h-12 w-full items-center justify-between rounded-2xl border px-4 text-left text-sm font-medium outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${
          readOnly ? 'cursor-default' : 'cursor-pointer'
        } ${
          error
            ? 'border-red-400 bg-white text-slate-800'
            : open
              ? 'border-amber-500 bg-amber-50 text-slate-800'
              : readOnly
                ? 'border-gray-200 bg-white text-slate-800'
                : 'border-gray-200 bg-white text-slate-800 hover:border-amber-500 hover:bg-amber-50'
        }`}
      >
        <span className={selected ? 'text-slate-800' : 'font-normal text-slate-400'}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-slate-600"
        />
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute top-[calc(100%+6px)] right-0 left-0 z-30 rounded-xl border border-gray-100 bg-white p-1 shadow-lg"
        >
          {items.map((item, index) => {
            const isSelected = item.value === value
            const isActive = index === activeIndex

            return (
              <li key={item.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-amber-50 text-amber-500'
                      : 'text-gray-700 hover:bg-amber-200 hover:text-amber-800'
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectValue(item.value)}
                >
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
