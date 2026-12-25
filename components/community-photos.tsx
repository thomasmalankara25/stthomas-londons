"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { COMMUNITY_SECTIONS, getShownCommunityPhotos, type CommunitySection } from "@/lib/api/community-photos"
import { cn } from "@/lib/utils"

const SLIDE_MS = 5000
const roundButton =
  "absolute flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-[#7A5C36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

/** The photos of one Community section: a single picture, or a slideshow when there are more. */
export function CommunityPhotos({ section }: { section: CommunitySection }) {
  const { name, original, alt } = COMMUNITY_SECTIONS[section]
  const [photos, setPhotos] = useState<string[]>([original])
  const [index, setIndex] = useState(0)
  const [reached, setReached] = useState(1) // photos up to here are loaded; the rest wait their turn
  const [shape, setShape] = useState<Record<string, "wide" | "upright">>({}) // known once a photo has loaded
  const [playing, setPlaying] = useState(false)
  const [resting, setResting] = useState(false) // the pointer or the keyboard is on the photo
  const [inView, setInView] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  const total = photos.length
  const slideshow = total > 1
  const nextReady = !!shape[photos[(index + 1) % total]]

  useEffect(() => {
    let live = true
    getShownCommunityPhotos().then((all) => {
      const mine = all.filter((photo) => photo.section === section).map((photo) => photo.image_url)
      if (live && mine.length) setPhotos(mine)
    })
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return () => {
      live = false
    }
  }, [section])

  useEffect(() => {
    if (!slideshow || !frame.current) return
    const watcher = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 })
    watcher.observe(frame.current)
    return () => watcher.disconnect()
  }, [slideshow])

  useEffect(() => {
    if (!slideshow || !playing || resting || !inView || !nextReady) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % total), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [slideshow, playing, resting, inView, nextReady, index, total])

  useEffect(() => {
    if (inView) setReached((r) => Math.max(r, index + 2))
  }, [index, inView])

  // Choosing a photo by hand stops the slideshow.
  const choose = (step: number) => {
    setPlaying(false)
    setIndex((i) => (i + step + total) % total)
  }

  // A photo that cannot be shown is left out; the original picture is always there to fall back on.
  const drop = (src: string) => {
    setPhotos((all) => {
      const rest = all.filter((photo) => photo !== src)
      return rest.length ? rest : [original]
    })
    setIndex(0)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(dx < 0 ? 1 : -1)
  }

  if (!slideshow && photos[0] === original) {
    return (
      <Image src={original} alt={alt} width={600} height={400} className="w-full h-auto object-cover rounded-[20px] shadow-lg" />
    )
  }

  return (
    <div
      ref={frame}
      role="group"
      aria-roledescription={slideshow ? "slideshow" : undefined}
      aria-label={`${name} photos`}
      className="relative aspect-video touch-pan-y overflow-hidden rounded-[20px] bg-[#2c1810] shadow-lg"
      onMouseEnter={() => setResting(true)}
      onMouseLeave={() => setResting(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setResting(true)}
      onBlur={() => setResting(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
      }}
      onTouchEnd={slideshow ? handleTouchEnd : undefined}
    >
      {photos.map((src, i) =>
        i < reached || i === index ? (
          <div
            key={src}
            aria-hidden={i !== index}
            className={cn("absolute inset-0 transition-opacity duration-700", i === index ? "opacity-100" : "opacity-0")}
          >
            {/* An upright photo is shown whole, over a soft copy of itself, so nobody is cut off. */}
            {shape[src] === "upright" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={src === original ? alt : `${name}, photo ${i + 1} of ${total}`}
              draggable={false}
              onLoad={(e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget
                setShape((all) => ({ ...all, [src]: naturalWidth / naturalHeight < 1.2 ? "upright" : "wide" }))
              }}
              onError={() => drop(src)}
              className={cn("absolute inset-0 h-full w-full", shape[src] === "upright" ? "object-contain" : "object-cover")}
            />
          </div>
        ) : null,
      )}

      {slideshow && (
        <>
          <button type="button" className={cn(roundButton, "left-3 top-1/2 -translate-y-1/2")} onClick={() => choose(-1)} aria-label={`Previous ${name} photo`}>
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button type="button" className={cn(roundButton, "right-3 top-1/2 -translate-y-1/2")} onClick={() => choose(1)} aria-label={`Next ${name} photo`}>
            <ChevronRight className="h-6 w-6" />
          </button>
          <button
            type="button"
            className={cn(roundButton, "bottom-3 right-3")}
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? `Pause ${name} slideshow` : `Play ${name} slideshow`}
          >
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
          <p aria-live={playing ? "off" : "polite"} className="absolute bottom-3 left-3 rounded-full bg-black/50 px-3 py-1 text-sm text-white">
            <span className="sr-only">Photo </span>
            {index + 1} / {total}
          </p>
        </>
      )}
    </div>
  )
}
