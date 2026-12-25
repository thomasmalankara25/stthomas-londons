"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Edit, ExternalLink, Eye, EyeOff, Plus, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { deleteVideo, getAllVideos, saveVideo, type Video } from "@/lib/api/videos"
import { youtubeIdFromLink, youtubeLink, youtubePicture } from "@/lib/youtube"

const field = "mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
const isDuplicate = (error: unknown) => (error as { code?: string })?.code === "23505"

export function VideosTab() {
  const [videos, setVideos] = useState<Video[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState<number | "new" | null>(null)
  const [link, setLink] = useState("")
  const [title, setTitle] = useState("")
  const [saving, setSaving] = useState(false)
  const [noPicture, setNoPicture] = useState("") // the video YouTube has no picture for

  const youtubeId = youtubeIdFromLink(link)

  const load = async () => {
    try {
      setVideos(await getAllVideos())
      setFailed(false)
    } catch (error) {
      console.error("Videos could not be loaded:", error)
      setFailed(true)
    }
  }
  useEffect(() => {
    load()
  }, [])

  const open = (video?: Video) => {
    setEditing(video ? video.id : "new")
    setLink(video ? youtubeLink(video.youtube_id) : "")
    setTitle(video?.title ?? "")
  }

  /** Runs one change, then shows the list as the database has it. */
  const run = async (change: () => Promise<void>, done: string) => {
    setSaving(true)
    try {
      await change()
      toast.success(done)
      await load()
      return true
    } catch (error) {
      console.error("Video change failed:", error)
      toast.error(isDuplicate(error) ? "This video is already in the list." : "That did not save. Please try again.")
      return false
    } finally {
      setSaving(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!youtubeId) return toast.error("Please paste the link of one YouTube video")
    if (!title.trim()) return toast.error("Please enter a title")
    const id = editing === "new" ? undefined : (editing as number)
    if (await run(() => saveVideo({ title: title.trim(), youtube_id: youtubeId }, id), "Video saved")) setEditing(null)
  }

  const remove = async (video: Video) => {
    if (!confirm(`Remove “${video.title}” from the website for good? The video itself stays on YouTube.`)) return
    await run(() => deleteVideo(video.id), "Video removed")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Videos</h2>
          <p className="text-gray-600">
            YouTube videos on the Gallery page, newest first. The section appears once there is a video to show.
          </p>
        </div>
        <Button onClick={() => open()} className="bg-[#7A5C36] text-white hover:bg-[#63492A]">
          <Plus className="mr-2 h-4 w-4" />
          Add Video
        </Button>
      </div>

      {editing !== null && (
        <Card>
          <CardHeader>
            <CardTitle>{editing === "new" ? "New video" : "Edit video"}</CardTitle>
            <CardDescription>On YouTube the video must be Public or Unlisted, not Private.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-6 md:grid-cols-[1fr_280px]" aria-label="Video">
              <div className="space-y-4">
                <div>
                  <label htmlFor="video-link" className="text-sm font-medium text-gray-700">YouTube link</label>
                  <input id="video-link" required inputMode="url" autoComplete="off" value={link}
                    onChange={(e) => setLink(e.target.value)} placeholder="https://www.youtube.com/watch?v=..."
                    aria-describedby="video-link-help" className={field} />
                  <p id="video-link-help" role="status" className={`mt-1 text-sm ${link && !youtubeId ? "text-red-700" : "text-gray-500"}`}>
                    {link && !youtubeId
                      ? "This is not the link of one YouTube video. On YouTube, open the video, press Share and copy the link."
                      : "On YouTube, open the video, press Share and copy the link."}
                  </p>
                </div>
                <div>
                  <label htmlFor="video-title" className="text-sm font-medium text-gray-700">Title</label>
                  <input id="video-title" required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)}
                    placeholder="Parish Feast 2026" className={field} />
                </div>
                <div className="flex gap-3">
                  <Button type="submit" disabled={saving} className="bg-[#7A5C36] text-white hover:bg-[#63492A]">
                    {saving ? "Saving..." : "Save"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Preview</p>
                <div className="mt-1 flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-center text-sm text-gray-500">
                  {youtubeId ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={youtubeId} src={youtubePicture(youtubeId)} alt="Picture of the video" className="h-full w-full object-cover"
                      // For a video it cannot show, YouTube sends a small grey picture, 120 pixels wide.
                      onLoad={(e) => setNoPicture(e.currentTarget.naturalWidth <= 120 ? youtubeId : "")}
                      onError={() => setNoPicture(youtubeId)} />
                  ) : (
                    <span className="px-4">The picture of the video appears here</span>
                  )}
                </div>
                {youtubeId && noPicture === youtubeId && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    YouTube shows no picture for this video. Please check the link, and that the video is not Private.
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {failed ? (
            <div className="py-12 text-center text-gray-600">
              <p className="mb-4">Videos could not be loaded.</p>
              <Button variant="outline" onClick={load}>Try again</Button>
            </div>
          ) : videos === null ? (
            <p className="py-12 text-center text-gray-500">Loading...</p>
          ) : videos.length === 0 ? (
            <p className="py-12 text-center text-gray-500">No videos yet. The Gallery page shows only photo albums until you add one.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {["Video", "Status", "Actions"].map((h) => (
                      <th key={h} className="p-4 text-left font-medium text-gray-700">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {videos.map((video) => (
                    <tr key={video.id} className={`border-t ${video.hidden ? "bg-gray-50" : ""}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={youtubePicture(video.youtube_id)} alt="" loading="lazy" className="h-14 w-24 shrink-0 rounded bg-gray-100 object-cover" />
                          <p className="min-w-[10rem] font-medium text-gray-800">{video.title}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        {video.hidden ? (
                          <Badge className="bg-gray-200 text-gray-800">Hidden</Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">On Gallery</Badge>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" asChild>
                            <a href={youtubeLink(video.youtube_id)} target="_blank" rel="noopener noreferrer" title="Open on YouTube">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                          <Button size="sm" variant="ghost" title="Edit" disabled={saving} onClick={() => open(video)}>
                            <Edit className="h-4 w-4" /> Edit
                          </Button>
                          <Button size="sm" variant="ghost" title={video.hidden ? "Show" : "Hide"} disabled={saving}
                            onClick={() => run(() => saveVideo({ hidden: !video.hidden }, video.id),
                              video.hidden ? "Video shown on the website" : "Video hidden from the website")}>
                            {video.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            {video.hidden ? "Show" : "Hide"}
                          </Button>
                          <Button size="sm" variant="ghost" title="Delete" disabled={saving} onClick={() => remove(video)}
                            className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" /> Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
