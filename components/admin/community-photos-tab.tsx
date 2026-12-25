"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Eye, EyeOff, Star, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  addCommunityPhoto,
  COMMUNITY_SECTIONS,
  deleteCommunityPhoto,
  getAllCommunityPhotos,
  updateCommunityPhoto,
  type CommunityPhoto,
  type CommunitySection,
} from "@/lib/api/community-photos"
import { uploadFileToS3 } from "@/lib/s3-upload"
import { shrinkImage } from "@/lib/shrink-image"

const TYPES = ["image/jpeg", "image/png", "image/webp"]

export function CommunityPhotosTab() {
  const [photos, setPhotos] = useState<CommunityPhoto[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState<string | null>(null) // what is happening now, in words

  const load = async () => {
    try {
      setPhotos(await getAllCommunityPhotos())
      setFailed(false)
    } catch (error) {
      console.error("Community photos could not be loaded:", error)
      setFailed(true)
    }
  }
  useEffect(() => {
    load()
  }, [])

  const run = async (change: () => Promise<void>, done: string) => {
    setBusy("Saving...")
    try {
      await change()
      toast.success(done)
    } catch (error) {
      console.error("Community photo change failed:", error)
      toast.error("That did not save. Please try again.")
    }
    await load()
    setBusy(null)
  }

  const add = async (section: CommunitySection, input: HTMLInputElement) => {
    const chosen = Array.from(input.files ?? [])
    input.value = ""
    if (!chosen.length) return
    const files = chosen.filter((file) => TYPES.includes(file.type))
    if (files.length < chosen.length) toast.error("Only JPG, PNG and WebP pictures can be added")
    let position = Math.max(0, ...(photos ?? []).filter((p) => p.section === section).map((p) => p.position))
    let added = 0
    for (const [i, file] of files.entries()) {
      setBusy(`Adding ${i + 1} of ${files.length}...`)
      try {
        const result = await uploadFileToS3(await shrinkImage(file))
        if (!result.success || !result.s3Url) throw new Error(result.error || "The picture did not upload")
        await addCommunityPhoto(section, result.s3Url, ++position)
        added++
      } catch (error) {
        console.error("Community photo did not upload:", error)
        toast.error(`${file.name} was not added. Please try it again.`)
      }
    }
    if (added) toast.success(added === 1 ? "1 photo added" : `${added} photos added`)
    await load()
    setBusy(null)
  }

  const remove = (photo: CommunityPhoto) => {
    if (!confirm("Remove this photo from the Community page for good?")) return
    run(() => deleteCommunityPhoto(photo.id), "Photo removed")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Community Photos</h2>
        <p className="max-w-3xl text-gray-600">
          With one photo, a section shows it as a picture. With two or more, it becomes a slideshow; 3 to 8 work best.
          Please add only photos of people who have agreed to be shown, and ask the parents first for children.
        </p>
      </div>

      {failed ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-600">
            <p className="mb-4">Community photos could not be loaded.</p>
            <Button variant="outline" onClick={load}>Try again</Button>
          </CardContent>
        </Card>
      ) : photos === null ? (
        <p className="py-12 text-center text-gray-500">Loading...</p>
      ) : (
        (Object.keys(COMMUNITY_SECTIONS) as CommunitySection[]).map((section) => {
          const { name, original } = COMMUNITY_SECTIONS[section]
          const mine = photos.filter((photo) => photo.section === section)
          const shown = mine.filter((photo) => !photo.hidden)
          return (
            <Card key={section} role="region" aria-label={`${name} photos`}>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
                <div>
                  <CardTitle className="text-xl">{name}</CardTitle>
                  <p className="mt-1 text-sm text-gray-600">
                    {shown.length === 0
                      ? "All photos are hidden, so the page shows the original picture."
                      : shown.length === 1
                        ? "1 photo on the page"
                        : `Slideshow with ${shown.length} photos`}
                  </p>
                </div>
                <Button asChild size="sm" className="bg-[#7A5C36] text-white hover:bg-[#63492A]">
                  <label className={busy ? "pointer-events-none opacity-50" : "cursor-pointer"}>
                    {busy ?? "Add photos"}
                    <input type="file" multiple accept={TYPES.join(",")} className="sr-only" disabled={busy !== null}
                      aria-label={`Add photos to ${name}`} onChange={(e) => add(section, e.currentTarget)} />
                  </label>
                </Button>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {mine.map((photo) => (
                    <li key={photo.id} className="overflow-hidden rounded-lg border bg-white">
                      <div className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.image_url} alt={`${name} photo`} loading="lazy"
                          className={`aspect-video w-full bg-gray-100 object-contain ${photo.hidden ? "opacity-50" : ""}`} />
                        {photo.hidden ? (
                          <Badge className="absolute left-2 top-2 bg-gray-200 text-gray-800">Hidden</Badge>
                        ) : (
                          photo.id === shown[0].id && <Badge className="absolute left-2 top-2 bg-green-100 text-green-800">Shown first</Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 p-2">
                        {!photo.hidden && photo.id !== shown[0].id && (
                          <Button size="sm" variant="ghost" disabled={busy !== null}
                            onClick={() => run(() => updateCommunityPhoto(photo.id, { position: mine[0].position - 1 }), "This photo is now first")}>
                            <Star className="h-4 w-4" /> Make first
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" disabled={busy !== null}
                          onClick={() => run(() => updateCommunityPhoto(photo.id, { hidden: !photo.hidden }),
                            photo.hidden ? "Photo shown on the website" : "Photo hidden from the website")}>
                          {photo.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          {photo.hidden ? "Show" : "Hide"}
                        </Button>
                        {/* The original picture can be hidden but not removed. */}
                        {photo.image_url !== original && (
                          <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => remove(photo)}
                            className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" /> Delete
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )
        })
      )}
    </div>
  )
}
