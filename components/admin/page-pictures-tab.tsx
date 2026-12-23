"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  getPagePictures,
  PAGES,
  resetPagePicture,
  setPagePicture,
  type PageKey,
  type PagePictures,
} from "@/lib/api/page-pictures"
import { uploadFileToS3 } from "@/lib/s3-upload"
import { shrinkImage } from "@/lib/shrink-image"

const TYPES = ["image/jpeg", "image/png", "image/webp"]

export function PagePicturesTab() {
  const [pictures, setPictures] = useState<PagePictures>({})
  const [busy, setBusy] = useState<PageKey | null>(null)

  useEffect(() => {
    getPagePictures().then(setPictures)
  }, [])

  const run = async (page: PageKey, change: () => Promise<void>, done: string) => {
    setBusy(page)
    try {
      await change()
      setPictures(await getPagePictures())
      toast.success(done)
    } catch (error) {
      console.error("Page picture change failed:", error)
      toast.error(error instanceof Error && error.message ? error.message : "That did not save. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  const choose = (page: PageKey, input: HTMLInputElement) => {
    const file = input.files?.[0]
    input.value = ""
    if (!file) return
    if (!TYPES.includes(file.type)) return toast.error("Please choose a JPG, PNG or WebP picture")
    run(
      page,
      async () => {
        const result = await uploadFileToS3(await shrinkImage(file))
        if (!result.success || !result.s3Url) throw new Error(result.error || "The picture did not upload")
        await setPagePicture(page, result.s3Url)
      },
      "Picture changed",
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Page Pictures</h2>
        <p className="text-gray-600">
          The picture behind the heading at the top of each page. Wide pictures work best. Large photos are made smaller
          for you.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {(Object.keys(PAGES) as PageKey[]).filter((page) => page !== "home").map((page) => (
          <Card key={page} className="overflow-hidden">
            <div className="relative h-40 bg-gray-100">
              <Image src={pictures[page] ?? PAGES[page].original} alt={`Current picture for ${PAGES[page].name}`} fill className="object-cover" />
            </div>
            <CardContent className="space-y-3 p-4">
              <p className="font-medium text-gray-800">{PAGES[page].name}</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="bg-[#7A5C36] text-white hover:bg-[#63492A]">
                  <label className={busy ? "pointer-events-none opacity-50" : "cursor-pointer"}>
                    {busy === page ? "Working..." : "Change picture"}
                    <input type="file" accept={TYPES.join(",")} className="sr-only" disabled={busy !== null}
                      aria-label={`Change picture for ${PAGES[page].name}`} onChange={(e) => choose(page, e.currentTarget)} />
                  </label>
                </Button>
                {pictures[page] && (
                  <Button size="sm" variant="outline" disabled={busy !== null}
                    onClick={() => run(page, () => resetPagePicture(page), "Original picture restored")}>
                    Use original
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
