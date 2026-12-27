"use client"

import { Fragment, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { HeroLight } from "@/components/page-hero"

const TITLE = [
  ["St.", "Thomas"],
  ["Syro-Malankara"],
  ["Catholic", "Parish"],
]

/** The opening of the Home page: the parish's own drone flight towards the church. */
export function HomeHero() {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    // The still picture is enough for visitors who ask for less movement or less data.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || connection?.saveData) return
    video.current?.play().catch(() => {})
  }, [])

  const toggle = () => {
    if (!video.current) return
    if (video.current.paused) video.current.play().catch(() => {})
    else video.current.pause()
  }

  let word = 0

  return (
    <section className="home-hero relative flex h-[82svh] max-h-[820px] min-h-[620px] items-end overflow-hidden bg-[#2B1A0E] lg:items-center">
      <div className="home-hero-camera absolute inset-0 lg:left-[8%]" aria-hidden="true">
        <picture>
          <source media="(max-width: 1023px)" srcSet="/images/banners/home-drone-phone.webp" />
          <img
            src="/images/banners/home-drone.webp"
            alt=""
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="home-hero-video absolute inset-0 h-full w-full object-cover"
        >
          <source media="(max-width: 1023px)" src="/videos/church-drone-phone.mp4" type="video/mp4" />
          <source src="/videos/church-drone.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="home-hero-warmth absolute inset-0" aria-hidden="true" />
      <div className="home-hero-shade absolute inset-0" aria-hidden="true" />
      <HeroLight />
      <div className="home-hero-sweep" aria-hidden="true" />
      <div className="home-hero-bar top-0 origin-top" aria-hidden="true" />
      <div className="home-hero-bar bottom-0 origin-bottom" aria-hidden="true" />

      <div className="container relative z-10 mx-auto px-4 pb-12 text-center md:px-8 lg:pb-0 lg:text-left">
        <div className="mb-5 flex items-center justify-center gap-4 lg:justify-start">
          <div className="home-hero-line h-px w-12 bg-[#E9C987]" />
          <span className="home-hero-rise text-sm font-medium tracking-wide text-[#F0D7A4]">We Believe in God</span>
        </div>
        <h1 className="mb-6 text-4xl font-bold leading-[1.1] text-white md:text-5xl lg:text-6xl">
          {TITLE.map((line, i) => (
            <span key={i} className="block">
              {line.map((text) => (
                // The space sits outside the clipped box, so the name is read and copied as separate words.
                <Fragment key={text}>
                  <span className="home-hero-mask">
                    <span className="home-hero-word" style={{ animationDelay: `${0.9 + word++ * 0.14}s, 2.6s` }}>
                      {text}
                    </span>
                  </span>{" "}
                </Fragment>
              ))}
            </span>
          ))}
        </h1>
        <p
          className="home-hero-rise mx-auto mb-8 max-w-lg text-base leading-relaxed text-white md:text-lg lg:mx-0"
          style={{ animationDelay: "1.9s" }}
        >
          Malankara Catholic Church is one of the oriental Catholic rites of the Catholic Church, based in Kerala,
          India. It belongs to the Antiochian liturgical family formed by the reunion movement with the Universal
          Catholic Church by the Malankara Orthodox bishop Mar Ivanios in 1930.
        </p>
        <div className="home-hero-rise" style={{ animationDelay: "2.2s" }}>
          <Button asChild variant="parish" size="site">
            <Link href="/register">Register With Us</Link>
          </Button>
        </div>
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/45 text-white transition-colors hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9C987] md:right-8 lg:bottom-6 lg:top-auto"
      >
        {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
      </button>
    </section>
  )
}
