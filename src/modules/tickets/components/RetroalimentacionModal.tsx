import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { ButtonComponent } from '@/shared'
import { DetailReadField } from './DetailFields'

const COMMENT_MAX_HEIGHT = 224

function AdaptiveComment({ label, value }: { label: string; value: string }) {
  const areaRef = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const area = areaRef.current
    if (!area) return
    area.style.height = 'auto'
    const nextHeight = Math.min(area.scrollHeight, COMMENT_MAX_HEIGHT)
    area.style.height = `${nextHeight}px`
    area.style.overflowY = area.scrollHeight > COMMENT_MAX_HEIGHT ? 'auto' : 'hidden'
  }, [value])

  return (
    <div className="flex w-full flex-col gap-2">
      <span className="text-base font-semibold text-neutral-900">{label}</span>
      <textarea
        ref={areaRef}
        readOnly
        value={value}
        rows={1}
        className="w-full cursor-default resize-none rounded-xl border border-stone-200 bg-white px-4 py-3 text-base leading-relaxed text-stone-800 shadow-[0_4px_14px_rgba(28,25,23,0.12)] outline-none"
      />
    </div>
  )
}

type RetroalimentacionModalProps = {
  nombre: string
  calificacionAtencion: number
  calificacionSolucion: number
  problemaSolucionado: boolean
  comentarioCliente: string
  onClose: () => void
}

export function RetroalimentacionModal({
  nombre,
  calificacionAtencion,
  calificacionSolucion,
  problemaSolucionado,
  comentarioCliente,
  onClose,
}: RetroalimentacionModalProps) {
  const titleId = useId()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/35 px-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[min(46rem,calc(100dvh-2rem))] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_18px_50px_rgba(28,25,23,0.18)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-gray-100 px-7 py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-neutral-900">
              Retroalimentación
            </h2>
            <p className="mt-1 truncate text-sm text-neutral-500">{nombre}</p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto px-7 py-6">
          <DetailReadField
            label="Atención recibida"
            value={`${calificacionAtencion} / 5`}
          />
          <DetailReadField
            label="Solución del problema"
            value={`${calificacionSolucion} / 5`}
          />
          <DetailReadField
            label="¿El problema se solucionó?"
            value={problemaSolucionado ? 'Sí' : 'No'}
          />
          <AdaptiveComment
            label="Comentario del cliente"
            value={comentarioCliente || 'Sin comentario.'}
          />
        </div>

        <footer className="flex justify-end border-t border-gray-100 px-7 py-4">
          <ButtonComponent onClick={onClose}>Cerrar</ButtonComponent>
        </footer>
      </section>
    </div>
  )
}
