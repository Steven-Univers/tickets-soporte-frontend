import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { getPageSizeOptions, type PageSizeOption } from '../utils/pageSize'

type PageSizeDropdownProps = {
  totalRows: number
  mode: PageSizeOption['id']
  onChange: (mode: PageSizeOption['id']) => void
}

export function PageSizeDropdown({
  totalRows,
  mode,
  onChange,
}: PageSizeDropdownProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const options = getPageSizeOptions(totalRows)
  const current = options.find((option) => option.id === mode) ?? options[0]
  const locked = options.length <= 1
  const menuOpen = open && !locked

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [menuOpen])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={locked}
        aria-haspopup="listbox"
        aria-expanded={menuOpen}
        onClick={() => {
          if (locked) return
          setOpen((currentOpen) => !currentOpen)
        }}
        className={`inline-flex min-w-24 items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 ${
          locked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-gray-50'
        }`}
      >
        <span>{current?.label ?? 'Todos'}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      </button>

      {menuOpen ? (
        <ul
          role="listbox"
          className="absolute bottom-[calc(100%+6px)] left-0 z-50 min-w-28 rounded-xl border border-gray-200 bg-white p-1 text-xs shadow-lg"
        >
          {options.map((option) => {
            const selected = option.id === current?.id
            return (
              <li key={String(option.id)}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`flex w-full cursor-pointer items-center rounded-lg px-2 py-1.5 text-left ${
                    selected
                      ? 'bg-amber-50 font-semibold text-amber-500'
                      : 'text-gray-700 hover:bg-amber-50 hover:text-amber-500'
                  }`}
                  onClick={() => {
                    onChange(option.id)
                    setOpen(false)
                  }}
                >
                  {option.label}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
