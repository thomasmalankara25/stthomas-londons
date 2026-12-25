const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/
const HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtube-nocookie.com"]

/** Finds the video code in any normal YouTube link. Returns null for playlists, channels and other websites. */
export function youtubeIdFromLink(link: string): string | null {
  const text = link.trim()
  if (!text) return null
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }
  if (!HOSTS.includes(url.hostname.toLowerCase())) return null

  const [first, second] = url.pathname.split("/").filter(Boolean)
  const id =
    url.hostname.toLowerCase() === "youtu.be"
      ? first
      : first === "watch"
        ? url.searchParams.get("v")
        : ["shorts", "live", "embed", "v"].includes(first)
          ? second
          : null
  return id && VIDEO_ID.test(id) ? id : null
}

export const youtubeLink = (id: string) => `https://www.youtube.com/watch?v=${id}`
export const youtubePicture = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
/** The privacy player: YouTube sets no cookies until the visitor plays the video. */
export const youtubePlayer = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`
