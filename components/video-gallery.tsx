"use client"

import { useState } from "react"
import { Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Video } from "@/lib/api/videos"
import { youtubePicture } from "@/lib/youtube"

const FIRST = 6

/** The parish videos under the photo albums. Nothing from YouTube but the pictures loads until one is played. */
export function VideoGallery({ videos, onOpen }: { videos: Video[]; onOpen: (video: Video) => void }) {
  const [all, setAll] = useState(false)
  if (videos.length === 0) return null

  return (
    <section id="videos" className="scroll-mt-14 bg-white py-16">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-[2.5rem]">Our Videos</h2>
          <p className="mx-auto max-w-2xl text-lg text-gray-600">Watch services, celebrations and parish events</p>
        </div>
        <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {(all ? videos : videos.slice(0, FIRST)).map((video) => (
            <li key={video.id}>
              <button
                type="button"
                onClick={() => onOpen(video)}
                aria-haspopup="dialog"
                aria-label={`Play video: ${video.title}`}
                className="group block w-full overflow-hidden rounded-[20px] border bg-white text-left shadow-sm transition-shadow duration-300 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A5C36]"
              >
                <span className="relative block aspect-video overflow-hidden bg-[#2b1a0e]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={youtubePicture(video.youtube_id)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#7A5C36] text-white shadow-lg ring-4 ring-white/70 transition-transform duration-300 group-hover:scale-110">
                      <Play className="ml-1 h-7 w-7" fill="currentColor" aria-hidden />
                    </span>
                  </span>
                </span>
                <span className="block p-6">
                  <span className="line-clamp-2 text-xl font-semibold leading-snug text-gray-900 transition-colors group-hover:text-[#7A5C36]">
                    {video.title}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {!all && videos.length > FIRST && (
          <div className="mt-12 text-center">
            <Button variant="parishOutline" size="site" onClick={() => setAll(true)}>
              Show all {videos.length} videos
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
