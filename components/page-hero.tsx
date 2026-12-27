"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { getPagePictures, PAGES, type PageKey } from "@/lib/api/page-pictures"

/** Slow gold light and a few rising sparks. Decoration only; still when motion is reduced. */
export function HeroLight() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="hero-rays" />
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="hero-spark"
          style={{
            left: `${(i * 37 + 7) % 100}%`,
            width: 3 + (i % 3) * 2,
            height: 3 + (i % 3) * 2,
            animationDuration: `${11 + ((i * 5) % 9)}s`,
            animationDelay: `-${(i * 3.7) % 17}s`,
          }}
        />
      ))}
    </div>
  )
}

interface PageHeroProps {
  page: PageKey
  label: string
  title: string
  text: string
  /** Pictures that take turns, unless an administrator has chosen one. null: still loading. */
  slides?: string[] | null
  /** Shown above the label. */
  logo?: boolean
}

/** The heading area at the top of every inner page. */
export function PageHero({ page, label, title, text, slides, logo }: PageHeroProps) {
  const [chosen, setChosen] = useState<string | null | undefined>(undefined)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    let live = true
    // Wait briefly for the administrator's choice, so visitors never see one picture swap for another.
    const giveUp = setTimeout(() => live && setChosen((c) => (c === undefined ? null : c)), 1500)
    getPagePictures().then((pictures) => live && setChosen(pictures[page] ?? null))
    return () => {
      live = false
      clearTimeout(giveUp)
    }
  }, [page])

  const pictures = chosen ? [chosen] : slides?.length ? slides : [PAGES[page].original]
  const count = pictures.length

  useEffect(() => {
    if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(() => setCurrent((i) => i + 1), 7000)
    return () => clearInterval(timer)
  }, [count])

  return (
    <section className="relative overflow-hidden bg-[#5A4128] py-16 md:py-24">
      {chosen !== undefined && (chosen || slides !== null) && (
        <div className="hero-fade absolute inset-0" aria-hidden="true">
          {pictures.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              priority={i === 0}
              className={`hero-photo object-cover transition-opacity duration-[2000ms] ${
                i === current % count ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>
      )}
      <div className="hero-tint absolute inset-0" aria-hidden="true" />
      <HeroLight />
      <div className="container relative z-10 mx-auto px-4 text-center md:px-8">
        {logo && (
          <Image
            src="/images/church-logo.webp"
            alt="St. Thomas Syro-Malankara Catholic Parish, London, Canada"
            width={400}
            height={400}
            priority
            className="mx-auto mb-6 h-32 w-32 drop-shadow-lg md:h-40 md:w-40"
          />
        )}
        <div className="mb-6 flex items-center justify-center gap-4">
          <div className="h-px w-12 bg-white/70" />
          <span className="text-sm font-medium tracking-wide text-white">{label}</span>
          <div className="h-px w-12 bg-white/70" />
        </div>
        <h1 className="mb-6 text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">{title}</h1>
        <p className="mx-auto max-w-3xl text-lg leading-relaxed text-white">{text}</p>
      </div>
    </section>
  )
}
