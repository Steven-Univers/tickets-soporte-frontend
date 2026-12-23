import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { ButtonComponent } from '@/shared'
import { EncuestaRating } from './EncuestaRating'

const COMMENT_MAX_HEIGHT = 224
/** Cinco botones h-11/w-11 con gap-2, el mismo ancho de Atención recibida. */
const RATING_GROUP_WIDTH = 'w-[15.75rem] max-w-full'
const readFieldClass =
  'cursor-default rounded-xl border border-stone-200 bg-white text-base text-stone-800 shadow-[0_4px_14px_rgba(28,25,23,0.12)] outline-none'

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
    <div className="flex w-full flex-col items-center gap-2">
      <span className="text-center text-base font-semibold text-neutral-900">{label}</span>
      <textarea
        ref={areaRef}
        readOnly
        value={value}
        rows={1}
        className={`${readFieldClass} ${RATING_GROUP_WIDTH} min-h-11 resize-none px-4 py-2.5 text-center leading-relaxed`}
      />
    </div>
  )
}

type RetroalimentacionModalProps = {
  nombre: string
  correo: string
  calificacionAtencion: number
  calificacionSolucion: number
  problemaSolucionado: boolean
  comentarioCliente: string
  onClose: () => void
}

export function RetroalimentacionModal({
  nombre,
  correo,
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
        className="flex max-h-[min(46rem,calc(100dvh-2rem))] w-full max-w-[26rem] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_18px_50px_rgba(28,25,23,0.18)]"
      >
        <header className="relative border-b border-gray-100 px-12 py-5">
          <div className="min-w-0 text-center">
            <h2 id={titleId} className="text-lg font-semibold text-neutral-900">
              Retroalimentación
            </h2>
            <p className="mt-1 truncate text-sm text-neutral-500">{nombre}</p>
            {correo ? (
              <p className="mt-0.5 truncate text-sm text-neutral-400">{correo}</p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="absolute top-5 right-5 cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col items-center gap-5 overflow-auto px-7 py-6 text-center [&_fieldset]:items-center [&_fieldset>div]:justify-center [&_legend]:w-full">
          <EncuestaRating
            label="Atención recibida"
            value={calificacionAtencion}
            readOnly
          />
          <EncuestaRating
            label="Solución del problema"
            value={calificacionSolucion}
            readOnly
          />
          <div className="flex w-full flex-col items-center gap-2">
            <span className="text-base font-semibold text-neutral-900">
              ¿El problema se solucionó?
            </span>
            <div className={`${readFieldClass} ${RATING_GROUP_WIDTH} flex h-11 items-center justify-center px-4`}>
              {problemaSolucionado ? 'Sí' : 'No'}
            </div>
          </div>
          <AdaptiveComment
            label="Comentario del cliente"
            value={comentarioCliente || 'Sin comentario.'}
          />
        </div>

        <footer className="flex justify-center border-t border-gray-100 px-7 py-4">
          <ButtonComponent variant="danger" onClick={onClose} className="translate-x-5">
            Cerrar
          </ButtonComponent>
        </footer>
      </section>
    </div>
  )
}
