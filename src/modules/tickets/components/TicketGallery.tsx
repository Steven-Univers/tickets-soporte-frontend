import { useEffect, useMemo, useRef, useState } from 'react'
import { LightGallery } from '@lightgallery/react'
import Thumbnail from '@lightgallery/react/plugins/thumbnail'
import Zoom from '@lightgallery/react/plugins/zoom'
import 'lightgallery/css/lightgallery.css'
import 'lightgallery/css/lg-thumbnail.css'
import 'lightgallery/css/lg-zoom.css'
import { Skeleton } from '@/shared'
import { useTicketGalleryImages } from '../ticketsQueries'
import type { TicketAdjunto } from '../types/types'

const AUTO_ADVANCE_MS = 6500

type TicketGalleryProps = {
  ticketId: string
  adjuntos: TicketAdjunto[]
  bitacoraId?: number
}

function galleryZoomScale() {
  const scale = document.querySelector('.lg-item.lg-current .lg-zoom-scale')
  if (!scale) return 1
  const transform = getComputedStyle(scale).transform
  if (!transform || transform === 'none') return 1
  const matrix = new DOMMatrixReadOnly(transform)
  return matrix.a || 1
}

function clickGalleryButton(label: string) {
  const button = document.querySelector<HTMLButtonElement>(
    `.lg-outer button[aria-label="${label}"]`,
  )
  button?.click()
}

function useGalleryMouseZoom(open: boolean) {
  useEffect(() => {
    if (!open) return

    let startX = 0
    let startY = 0

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      startX = event.clientX
      startY = event.clientY
    }

    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (!target?.closest('.lg-content')) return
      event.preventDefault()
      clickGalleryButton('Zoom in')
    }

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return
      const target = event.target as HTMLElement | null
      if (!target?.closest('.lg-content') || target.closest('button')) return
      const moved =
        Math.abs(event.clientX - startX) > 6 || Math.abs(event.clientY - startY) > 6
      if (moved || galleryZoomScale() <= 1.01) return
      clickGalleryButton('View actual size')
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('click', onClick)
    }
  }, [open])
}

export function TicketGallery({
  ticketId,
  adjuntos,
  bitacoraId,
}: TicketGalleryProps) {
  const { blobs, loading, failed } = useTicketGalleryImages(
    ticketId,
    adjuntos,
    bitacoraId,
  )
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [paused, setPaused] = useState(false)
  const stripRef = useRef<HTMLDivElement>(null)
  const images = useMemo(() => {
    if (failed || blobs.some((blob) => !blob)) return []
    return blobs.map((blob) => URL.createObjectURL(blob as Blob))
  }, [blobs, failed])
  const current = images[index] ?? images[0]
  const loadingImages = loading

  useEffect(() => {
    return () => {
      images.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [images])

  useGalleryMouseZoom(open)

  useEffect(() => {
    if (images.length < 2 || paused || open) return

    const timer = window.setInterval(() => {
      setIndex((currentIndex) => (currentIndex + 1) % images.length)
    }, AUTO_ADVANCE_MS)

    return () => window.clearInterval(timer)
  }, [images.length, index, open, paused])

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const active = strip.querySelector<HTMLElement>('[aria-current="true"]')
    if (!active) return

    const stripRect = strip.getBoundingClientRect()
    const activeRect = active.getBoundingClientRect()
    const delta =
      activeRect.left +
      activeRect.width / 2 -
      (stripRect.left + stripRect.width / 2)

    if (Math.abs(delta) < 1) return
    strip.scrollTo({ left: strip.scrollLeft + delta, behavior: 'smooth' })
  }, [index, images.length])

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      if (strip.scrollWidth <= strip.clientWidth) return
      event.preventDefault()
      strip.scrollLeft += event.deltaY
    }

    strip.addEventListener('wheel', onWheel, { passive: false })
    return () => strip.removeEventListener('wheel', onWheel)
  }, [images.length])

  if (loadingImages) {
    return (
      <div className="mx-auto w-full" aria-busy="true">
        <Skeleton className="aspect-[2.2/1] w-full rounded-2xl" />
        <div className="mt-3 flex justify-center gap-2">
          <Skeleton className="h-11 w-11" />
          <Skeleton className="h-11 w-11" />
          <Skeleton className="h-11 w-11" />
        </div>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="mx-auto grid aspect-[2.2/1] w-full place-items-center rounded-2xl bg-neutral-300 text-sm text-neutral-500">
        Sin capturas
      </div>
    )
  }

  const slides = images.map((src, imageIndex) => ({
    src,
    thumb: src,
    alt: `Captura ${imageIndex + 1}`,
  }))

  return (
    <div
      className="flex w-full flex-col items-center gap-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <button
        type="button"
        className="aspect-[2.2/1] w-full cursor-zoom-in overflow-hidden rounded-2xl border border-gray-300 bg-neutral-300"
        aria-label={`Ampliar captura ${index + 1}`}
        onClick={() => setOpen(true)}
      >
        <img
          src={current}
          alt={`Captura ${index + 1}`}
          className="h-full w-full object-cover"
          draggable={false}
        />
      </button>

      <div
        ref={stripRef}
        className="flex w-full max-w-full overflow-x-auto px-1 py-1 [scrollbar-width:thin]"
      >
        <div className="mx-auto flex w-max gap-2">
        {images.map((src, imageIndex) => {
          const selected = imageIndex === index
          return (
            <button
              key={`${ticketId}-${imageIndex}`}
              type="button"
              aria-label={`Ver captura ${imageIndex + 1}`}
              aria-current={selected ? 'true' : undefined}
              onClick={() => setIndex(imageIndex)}
              className={`h-11 w-11 shrink-0 overflow-hidden rounded-md bg-neutral-300 ${
                selected ? 'ring-2 ring-amber-500 ring-offset-2' : ''
              }`}
            >
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover"
                draggable={false}
              />
            </button>
          )
        })}
        </div>
      </div>

      <LightGallery
        slides={slides}
        open={open}
        index={index}
        onIndexChange={setIndex}
        onClose={() => setOpen(false)}
        download={false}
        plugins={[Thumbnail, Zoom]}
        zoom={{ scale: 1.5, showZoomInOutIcons: true, infiniteZoom: true }}
        thumbnail={{ animateThumb: true, enableThumbDrag: true }}
      />
    </div>
  )
}
