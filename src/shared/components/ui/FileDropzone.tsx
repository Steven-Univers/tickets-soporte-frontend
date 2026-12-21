import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react'
import { LightGallery } from '@lightgallery/react'
import Thumbnail from '@lightgallery/react/plugins/thumbnail'
import Zoom from '@lightgallery/react/plugins/zoom'
import 'lightgallery/css/lightgallery.css'
import 'lightgallery/css/lg-thumbnail.css'
import 'lightgallery/css/lg-zoom.css'
import { showErrorToast } from './showErrorToast'

const MAX_IMAGES = 15
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])
const ALLOWED_IMAGE_EXTENSION = /\.(jpe?g|png|webp)$/i
const ALLOWED_IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'
const ALLOWED_IMAGE_LABEL = 'JPG, PNG o WebP'

function isAllowedImage(file: File) {
  if (ALLOWED_IMAGE_TYPES.has(file.type)) return true
  return file.type === '' && ALLOWED_IMAGE_EXTENSION.test(file.name)
}

type FileDropzoneProps = {
  files: File[]
  onChange: (files: File[]) => void
}

type PreviewItem = {
  file: File
  url: string
  key: string
}

function useImagePreviews(files: File[]): PreviewItem[] {
  const previews = useMemo(
    () =>
      files.map((file, index) => ({
        file,
        url: URL.createObjectURL(file),
        key: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      })),
    [files],
  )

  useEffect(() => {
    return () => {
      previews.forEach((item) => URL.revokeObjectURL(item.url))
    }
  }, [previews])

  return previews
}

export function FileDropzone({ files, onChange }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const previews = useImagePreviews(files)
  const hasFiles = previews.length > 0

  const slides = previews.map((item) => ({
    src: item.url,
    thumb: item.url,
    alt: item.file.name,
  }))

  const mergeFiles = (incoming: FileList | null) => {
    if (!incoming?.length) return

    if (files.length >= MAX_IMAGES) {
      showErrorToast('El máximo es de 15 imágenes')
      return
    }

    const next = [...files]
    let skippedByLimit = false
    let skippedByType = false

    for (const file of Array.from(incoming)) {
      if (!isAllowedImage(file)) {
        skippedByType = true
        continue
      }
      if (next.some((item) => item.name === file.name && item.size === file.size)) {
        continue
      }
      if (next.length >= MAX_IMAGES) {
        skippedByLimit = true
        break
      }
      next.push(file)
    }

    if (skippedByType) {
      showErrorToast(`Solo se permiten imágenes ${ALLOWED_IMAGE_LABEL}`)
    }

    if (skippedByLimit) {
      showErrorToast('El máximo es de 15 imágenes')
    }

    if (next.length !== files.length) {
      onChange(next)
    }
  }

  const removeAt = (index: number) => {
    onChange(files.filter((_, current) => current !== index))
    if (galleryOpen) {
      if (files.length <= 1) {
        setGalleryOpen(false)
        setGalleryIndex(0)
      } else if (galleryIndex >= files.length - 1) {
        setGalleryIndex(Math.max(0, files.length - 2))
      }
    }
  }

  const openPicker = () => {
    if (files.length >= MAX_IMAGES) {
      showErrorToast('El máximo es de 15 imágenes')
      return
    }
    inputRef.current?.click()
  }

  const openGalleryAt = (index: number) => {
    setGalleryIndex(index)
    setGalleryOpen(true)
  }

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setActive(true)
  }

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setActive(true)
  }

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setActive(false)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setActive(false)
    mergeFiles(event.dataTransfer.files)
  }

  useEffect(() => {
    const strip = stripRef.current
    if (!strip || !hasFiles) return

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      if (strip.scrollWidth <= strip.clientWidth) return
      event.preventDefault()
      strip.scrollLeft += event.deltaY
    }

    strip.addEventListener('wheel', onWheel, { passive: false })
    return () => strip.removeEventListener('wheel', onWheel)
  }, [hasFiles, previews.length])

  return (
    <div
      className={`w-full rounded-xl transition ${
        hasFiles && active ? 'ring-2 ring-amber-400 ring-offset-2' : ''
      }`}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept={ALLOWED_IMAGE_ACCEPT}
        multiple
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          mergeFiles(event.target.files)
          event.target.value = ''
        }}
      />

      {!hasFiles ? (
        <div
          role="button"
          tabIndex={0}
          className={`grid min-h-28 cursor-pointer place-items-center rounded-xl border border-dashed px-4 py-5 text-center transition ${
            active
              ? 'border-amber-500 bg-amber-50 text-stone-800'
              : 'border-stone-300 bg-amber-50/40 text-stone-500 hover:border-amber-400'
          }`}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              openPicker()
            }
          }}
          onClick={openPicker}
        >
          <p className="max-w-64 text-sm leading-relaxed">
            Click o Arrastra las fotografías para subirlas
          </p>
          <p className="mt-1 text-xs text-stone-400">JPG, PNG o WebP</p>
        </div>
      ) : (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-stone-500">
              {previews.length}{' '}
              {previews.length === 1 ? 'imagen agregada' : 'imágenes agregadas'}
            </p>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-amber-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 active:translate-y-px"
              onClick={openPicker}
            >
              + Agregar más
            </button>
          </div>

          <div
            ref={stripRef}
            className="flex max-w-full flex-nowrap gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain px-1 pb-2 pt-2 [scrollbar-width:thin]"
          >
            {previews.map((item, index) => (
              <div
                key={item.key}
                className="relative h-[72px] w-[72px] shrink-0 grow-0"
              >
                <button
                  type="button"
                  className="h-full w-full overflow-hidden rounded-lg border border-stone-200 bg-stone-100 shadow-sm outline-none transition hover:border-amber-400 focus-visible:border-amber-500"
                  onClick={() => openGalleryAt(index)}
                  aria-label={`Ver ${item.file.name}`}
                >
                  <img
                    src={item.url}
                    alt={item.file.name}
                    className="pointer-events-none h-full w-full object-cover"
                    draggable={false}
                  />
                </button>

                <button
                  type="button"
                  aria-label={`Eliminar ${item.file.name}`}
                  className="absolute -right-1.5 -top-1.5 z-10 grid h-5 w-5 place-items-center rounded-full bg-stone-900 text-[11px] font-bold leading-none text-white shadow-sm transition hover:bg-red-600"
                  onClick={() => removeAt(index)}
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              aria-label="Agregar más imágenes"
              className="grid h-[72px] w-[72px] shrink-0 grow-0 place-items-center rounded-lg border border-dashed border-stone-300 bg-white text-2xl font-light text-stone-400 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-600"
              onClick={openPicker}
            >
              +
            </button>
          </div>

          <p className="mt-1 text-[11px] text-stone-400">
            Arrastra más fotos aquí o usa + Agregar más. Solo JPG, PNG o WebP
          </p>

          <LightGallery
            slides={slides}
            open={galleryOpen}
            index={galleryIndex}
            onIndexChange={setGalleryIndex}
            onClose={() => setGalleryOpen(false)}
            plugins={[Thumbnail, Zoom]}
            zoom={{ scale: 1.5 }}
            thumbnail={{ animateThumb: true }}
          />
        </div>
      )}
    </div>
  )
}
