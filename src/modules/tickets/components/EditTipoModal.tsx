import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { X } from 'lucide-react'
import { Dropdown, TICKET_PROBLEMA_TIPOS, type TicketProblemaTipo } from '@/shared'

type EditTipoModalProps = {
  value: TicketProblemaTipo
  anchorRef: RefObject<HTMLElement | null>
  onClose: () => void
  onSave: (tipo: TicketProblemaTipo) => void
}

type ModalPosition = {
  left: number
  top: number
}

const VIEWPORT_PADDING = 16

function getAnchorCenter(anchor: HTMLElement | null): ModalPosition {
  if (!anchor) {
    return {
      left: window.innerWidth / 2,
      top: window.innerHeight / 2,
    }
  }

  const rect = anchor.getBoundingClientRect()
  const visibleTop = Math.max(rect.top, VIEWPORT_PADDING)
  const visibleBottom = Math.min(rect.bottom, window.innerHeight - VIEWPORT_PADDING)
  const visibleLeft = Math.max(rect.left, VIEWPORT_PADDING)
  const visibleRight = Math.min(rect.right, window.innerWidth - VIEWPORT_PADDING)

  return {
    left:
      visibleRight > visibleLeft
        ? (visibleLeft + visibleRight) / 2
        : rect.left + rect.width / 2,
    top:
      visibleBottom > visibleTop
        ? (visibleTop + visibleBottom) / 2
        : rect.top + rect.height / 2,
  }
}

function clampToViewport(
  center: ModalPosition,
  width: number,
  height: number,
): ModalPosition {
  const halfWidth = width / 2
  const halfHeight = height / 2

  return {
    left: Math.min(
      Math.max(center.left, VIEWPORT_PADDING + halfWidth),
      window.innerWidth - VIEWPORT_PADDING - halfWidth,
    ),
    top: Math.min(
      Math.max(center.top, VIEWPORT_PADDING + halfHeight),
      window.innerHeight - VIEWPORT_PADDING - halfHeight,
    ),
  }
}

export function EditTipoModal({
  value,
  anchorRef,
  onClose,
  onSave,
}: EditTipoModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLFormElement>(null)
  const [draft, setDraft] = useState(value)
  const [position, setPosition] = useState<ModalPosition>({ left: 0, top: 0 })
  const [placed, setPlaced] = useState(false)

  useLayoutEffect(() => {
    const place = () => {
      const center = getAnchorCenter(anchorRef.current)
      const dialog = dialogRef.current
      if (!dialog) {
        setPosition(center)
        return
      }

      const { width, height } = dialog.getBoundingClientRect()
      setPosition(clampToViewport(center, width, height))
      setPlaced(true)
    }

    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [anchorRef])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (document.querySelector('[role="dialog"] [role="listbox"]')) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-900/20 backdrop-blur-xl"
      onClick={onClose}
    >
      <form
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fixed w-[min(100%-2rem,28rem)] rounded-3xl bg-white p-6 shadow-xl"
        style={{
          left: position.left,
          top: position.top,
          transform: 'translate(-50%, -50%)',
          visibility: placed ? 'visible' : 'hidden',
        }}
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          onSave(draft)
        }}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">
            Tipo de problema
          </h2>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-2">
          <span className="text-sm font-semibold text-slate-800">
            Tipo de problema
          </span>
          <Dropdown
            value={draft}
            options={TICKET_PROBLEMA_TIPOS}
            onChange={setDraft}
          />
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-xl bg-rose-100 px-5 text-sm font-semibold text-rose-500 hover:bg-rose-200"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-10 cursor-pointer rounded-xl bg-emerald-200 px-5 text-sm font-semibold text-emerald-700 hover:bg-emerald-300"
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  )
}
