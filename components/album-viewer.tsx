"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { Calendar, Camera, Check, ChevronLeft, ChevronRight, Link2, Pause, Play, X } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { cn, formatDateForDisplay } from "@/lib/utils"

export interface ViewerAlbum {
  id: string | number
  title: string
  description?: string | null
  date?: string
  created_at: string
}

interface AlbumViewerProps {
  album: ViewerAlbum
  onClose: () => void
}

const SLIDE_MS = 5000
const roundButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#A67C52] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C77A]"

/** Opens an album over the page: one large photo at a time, with arrows, swipe, previews and a slideshow. */
export function AlbumViewer({ album, onClose }: AlbumViewerProps) {
  const [photos, setPhotos] = useState<string[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [index, setIndex] = useState(0)
  const [loaded, setLoaded] = useState<Record<string, "ok" | "error">>({})
  const [playing, setPlaying] = useState(false)
  const [copied, setCopied] = useState(false)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const previews = useRef<HTMLDivElement>(null)

  const total = photos?.length ?? 0
  const photo = photos?.[index]
  const state = photo ? loaded[photo] : undefined

  useEffect(() => {
    let cancelled = false
    supabase
      .from("album_images")
      .select("image_url, image_order")
      .eq("album_id", album.id)
      .order("image_order")
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          console.error("Album photos did not load:", error)
          setFailed(true)
        } else {
          setPhotos((data ?? []).map((row) => row.image_url as string))
        }
      })
    return () => {
      cancelled = true
    }
  }, [album.id])

  const go = useCallback((step: number) => setIndex((i) => (total ? (i + step + total) % total : 0)), [total])

  // Choosing a photo by hand stops the slideshow.
  const choose = (step: number) => {
    setPlaying(false)
    go(step)
  }

  const markLoaded = (url: string, result: "ok" | "error") =>
    setLoaded((all) => (all[url] === result ? all : { ...all, [url]: result }))

  // The next photo is only fetched once this one has arrived; parish photos are large.
  useEffect(() => {
    if (!photos || !state || total < 2) return
    const next = new window.Image()
    next.src = photos[(index + 1) % total]
  }, [photos, index, state, total])

  // The slideshow waits for a photo to appear before it starts counting.
  useEffect(() => {
    if (!playing || !state) return
    const timer = setTimeout(() => go(1), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [playing, state, index, go])

  // Keeps the current preview in view without moving the page behind.
  useEffect(() => {
    const strip = previews.current
    const item = strip?.children[index] as HTMLElement | undefined
    if (strip && item) strip.scrollTo({ left: item.offsetLeft - (strip.clientWidth - item.clientWidth) / 2, behavior: "smooth" })
  }, [index, photos])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" && total > 1) choose(1)
    else if (e.key === "ArrowLeft" && total > 1) choose(-1)
    else return
    e.preventDefault()
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current
    touchStart.current = null
    if (!start || total < 2) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(dx < 0 ? 1 : -1)
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/gallery?album=${album.id}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="album-viewer-fade fixed inset-0 z-[60] bg-[#1c110a]/95 backdrop-blur-sm" />
        <Dialog.Content
          className="album-viewer-fade fixed inset-0 z-[61] flex flex-col text-white outline-none"
          aria-describedby={undefined}
          onKeyDown={handleKey}
          onOpenAutoFocus={(e) => {
            // The whole viewer takes the focus, so the arrow keys work at once and no button looks chosen.
            e.preventDefault()
            ;(e.currentTarget as HTMLElement).focus()
          }}
        >
          <div className="flex items-start gap-3 px-4 pb-3 pt-4 md:px-8">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-lg font-semibold md:text-2xl">{album.title}</Dialog.Title>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#E8D9C3]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" aria-hidden />
                  {formatDateForDisplay(album.date || album.created_at)}
                </span>
                {total > 0 && (
                  <span aria-live={playing ? "off" : "polite"}>
                    {index + 1} of {total}
                  </span>
                )}
              </p>
            </div>
            {total > 1 && (
              <button
                type="button"
                className={roundButton}
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                title={playing ? "Pause slideshow" : "Play slideshow"}
              >
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
            )}
            <button
              type="button"
              className={roundButton}
              onClick={copyLink}
              aria-label={copied ? "Link copied" : "Copy album link"}
              title={copied ? "Link copied" : "Copy album link"}
            >
              {copied ? <Check className="h-5 w-5" /> : <Link2 className="h-5 w-5" />}
            </button>
            <Dialog.Close className={roundButton} aria-label="Close album" title="Close">
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>

          <div
            className="relative min-h-0 flex-1 touch-pan-y"
            onTouchStart={(e) => {
              touchStart.current =
                e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
            }}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            {photo && state !== "error" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={photo}
                src={photo}
                alt={`${album.title}, photo ${index + 1} of ${total}`}
                draggable={false}
                ref={(img) => {
                  if (img?.complete && img.naturalWidth) markLoaded(photo, "ok")
                }}
                onLoad={() => markLoaded(photo, "ok")}
                onError={() => markLoaded(photo, "error")}
                className={cn(
                  "pointer-events-none absolute inset-0 m-auto h-full w-full select-none object-contain px-3 transition-opacity duration-500 md:px-24",
                  state === "ok" ? "opacity-100" : "opacity-0",
                )}
              />
            )}

            {((photos === null && !failed) || (photo && !state)) && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center" role="status">
                <div className="h-11 w-11 animate-spin rounded-full border-2 border-white/20 border-t-[#E8C77A]" />
                <span className="sr-only">Loading photo</span>
              </div>
            )}

            {(failed || photos?.length === 0 || state === "error") && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <Camera className="h-12 w-12 text-[#E8C77A]" aria-hidden />
                <p className="text-lg">
                  {photos?.length === 0
                    ? "Photos will be added to this album soon."
                    : failed
                      ? "The photos did not load. Please close the album and try again."
                      : "This photo did not load. Please try the next one."}
                </p>
              </div>
            )}

            {total > 1 && (
              <>
                <button
                  type="button"
                  className={cn(roundButton, "absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 md:left-8 md:h-12 md:w-12")}
                  onClick={() => choose(-1)}
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  className={cn(roundButton, "absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 md:right-8 md:h-12 md:w-12")}
                  onClick={() => choose(1)}
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          <div className="px-4 pb-5 pt-3 md:px-8">
            {album.description && (
              <p className="mx-auto mb-3 line-clamp-2 max-w-3xl text-center text-sm leading-relaxed text-[#E8D9C3]">
                {album.description}
              </p>
            )}
            {photos && total > 1 && (
              <div ref={previews} className="relative mx-auto flex max-w-full gap-2 overflow-x-auto p-1 md:w-fit">
                {photos.map((url, i) => (
                  <button
                    key={url + i}
                    type="button"
                    onClick={() => choose(i - index)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === index}
                    className={cn(
                      "h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-white/10 outline outline-2 outline-transparent transition focus-visible:outline-white",
                      i === index ? "outline-[#E8C77A]" : "opacity-60 hover:opacity-100",
                    )}
                  >
                    {/* Previews wait until the large photo is there */}
                    {(state || loaded[url]) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
