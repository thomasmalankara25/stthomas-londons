import { supabase } from "../supabase"

export const PAGES = {
  home: { name: "Home (sky behind the church)", original: "/images/banners/home-sky.webp" },
  about: { name: "About Us", original: "/images/banners/about.webp" },
  community: { name: "Community", original: "/images/banners/community.webp" },
  events: { name: "Events", original: "/images/banners/events.webp" },
  news: { name: "News", original: "/images/banners/news.webp" },
  gallery: { name: "Gallery (album photos, taking turns)", original: "/images/banners/events.webp" },
  contact: { name: "Contact", original: "/images/banners/contact.webp" },
} as const

export type PageKey = keyof typeof PAGES
export type PagePictures = Partial<Record<PageKey, string>>

let cached: Promise<PagePictures> | null = null

/** Pictures chosen by an administrator. A page that is missing uses its original. */
export function getPagePictures(): Promise<PagePictures> {
  cached ??= (async () => {
    const { data, error } = await supabase.from("page_pictures").select("page, image_url")
    if (error) {
      console.error("Page pictures could not be loaded:", error.message)
      cached = null
      return {}
    }
    return Object.fromEntries((data ?? []).map((row) => [row.page, row.image_url]))
  })()
  return cached
}

export async function setPagePicture(page: PageKey, imageUrl: string): Promise<void> {
  const { error } = await supabase
    .from("page_pictures")
    .upsert({ page, image_url: imageUrl, updated_at: new Date().toISOString() }, { onConflict: "page" })
  if (error) throw error
  cached = null
}

export async function resetPagePicture(page: PageKey): Promise<void> {
  const { error } = await supabase.from("page_pictures").delete().eq("page", page)
  if (error) throw error
  cached = null
}
