"use client"

import * as Dialog from "@radix-ui/react-dialog"
import { ExternalLink, X } from "lucide-react"
import type { Video } from "@/lib/api/videos"
import { youtubeLink, youtubePlayer } from "@/lib/youtube"

const roundButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#A67C52] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C77A]"

/** Plays one YouTube video over the Gallery page. Closing it stops the video. */
export function VideoViewer({ video, onClose }: { video: Video; onClose: () => void }) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="album-viewer-fade fixed inset-0 z-[60] bg-[#1c110a]/95 backdrop-blur-sm" />
        <Dialog.Content
          className="album-viewer-fade fixed inset-0 z-[61] flex flex-col text-white outline-none"
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            ;(e.currentTarget as HTMLElement).focus()
          }}
        >
          <div className="flex items-center gap-3 px-4 py-4 md:px-8">
            <Dialog.Title className="line-clamp-2 min-w-0 flex-1 text-lg font-semibold md:text-2xl">
              {video.title}
            </Dialog.Title>
            <a
              href={youtubeLink(video.youtube_id)}
              target="_blank"
              rel="noopener noreferrer"
              className={roundButton}
              aria-label="Watch on YouTube (opens in a new tab)"
              title="Watch on YouTube"
            >
              <ExternalLink className="h-5 w-5" />
            </a>
            <Dialog.Close className={roundButton} aria-label="Close video" title="Close">
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <div
            className="flex min-h-0 flex-1 items-center justify-center px-3 pb-6 md:px-8"
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            {/* As large as the screen allows, always 16:9 */}
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black" style={{ maxWidth: "calc((100dvh - 7.5rem) * 16 / 9)" }}>
              <iframe
                src={youtubePlayer(video.youtube_id)}
                title={video.title}
                className="h-full w-full border-0"
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
