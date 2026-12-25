import { supabase } from "../supabase"

export interface Video {
  id: number
  title: string
  youtube_id: string
  hidden: boolean
  created_at: string
}

const COLUMNS = "id, title, youtube_id, hidden, created_at"

/** Visitors: shown videos, newest first. Never throws, so the Gallery always loads. */
export async function getShownVideos(): Promise<Video[]> {
  const { data, error } = await supabase
    .from("videos")
    .select(COLUMNS)
    .eq("hidden", false)
    .order("created_at", { ascending: false })
  if (error) {
    console.error("Videos could not be loaded:", error.message)
    return []
  }
  return data ?? []
}

export async function getAllVideos(): Promise<Video[]> {
  const { data, error } = await supabase.from("videos").select(COLUMNS).order("created_at", { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function saveVideo(
  input: Partial<Pick<Video, "title" | "youtube_id" | "hidden">>,
  id?: number,
): Promise<void> {
  const row = { ...input, updated_at: new Date().toISOString() }
  const query = id ? supabase.from("videos").update(row).eq("id", id) : supabase.from("videos").insert(row)
  const { data, error } = await query.select("id")
  if (error) throw error
  if (!data?.length) throw new Error("Nothing was saved")
}

export async function deleteVideo(id: number): Promise<void> {
  const { data, error } = await supabase.from("videos").delete().eq("id", id).select("id")
  if (error) throw error
  if (!data?.length) throw new Error("Nothing was deleted")
}
