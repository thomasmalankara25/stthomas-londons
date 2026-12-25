import { supabase } from "../supabase"

/** The Community sections with photos, and the picture each one started with. */
export const COMMUNITY_SECTIONS = {
  "holy-mass": {
    name: "Holy Mass",
    original: "/images/holy-mass-service.jpg",
    alt: "Holy Mass celebration in Malankara Catholic Church with ornate iconostasis, clergy in white vestments, and congregation",
  },
  catechism: {
    name: "Catechism",
    original: "/images/catechism-children.jpg",
    alt: "Children and young people from catechism classes gathered in the church sanctuary with teachers and parents",
  },
  "prayer-meetings": {
    name: "Prayer Meetings",
    original: "/images/prayer-meeting.jpg",
    alt: "Community prayer meeting with priest in traditional vestments leading a group of parishioners in an intimate gathering",
  },
  mcym: {
    name: "MCYM",
    original: "/images/mcym-youth-group.jpg",
    alt: "Vibrant group of MCYM youth members gathered outside the church in traditional and modern attire, representing the active Malankara Catholic Youth Movement",
  },
  "mothers-forum": {
    name: "Mothers Forum",
    original: "/images/mothers-forum.jpg",
    alt: "Mothers Forum members in traditional Indian attire receiving certificates from the priest, showcasing their active participation in church activities and community service",
  },
} as const

export type CommunitySection = keyof typeof COMMUNITY_SECTIONS

export interface CommunityPhoto {
  id: number
  section: CommunitySection
  image_url: string
  position: number
  hidden: boolean
}

const COLUMNS = "id, section, image_url, position, hidden"

let shown: Promise<CommunityPhoto[]> | null = null

/** Visitors: the shown photos of every section, read once per visit. Never throws. */
export function getShownCommunityPhotos(): Promise<CommunityPhoto[]> {
  shown ??= (async () => {
    const { data, error } = await supabase
      .from("community_photos")
      .select(COLUMNS)
      .eq("hidden", false)
      .order("position")
      .order("id")
    if (error) {
      console.error("Community photos could not be loaded:", error.message)
      shown = null
      return []
    }
    return data ?? []
  })()
  return shown
}

export async function getAllCommunityPhotos(): Promise<CommunityPhoto[]> {
  const { data, error } = await supabase.from("community_photos").select(COLUMNS).order("position").order("id")
  if (error) throw error
  return data ?? []
}

export async function addCommunityPhoto(section: CommunitySection, imageUrl: string, position: number): Promise<void> {
  const { error } = await supabase.from("community_photos").insert({ section, image_url: imageUrl, position })
  if (error) throw error
  shown = null
}

export async function updateCommunityPhoto(
  id: number,
  change: Partial<Pick<CommunityPhoto, "hidden" | "position">>,
): Promise<void> {
  const { data, error } = await supabase
    .from("community_photos")
    .update({ ...change, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (!data?.length) throw new Error("Nothing was saved")
  shown = null
}

export async function deleteCommunityPhoto(id: number): Promise<void> {
  const { data, error } = await supabase.from("community_photos").delete().eq("id", id).select("id")
  if (error) throw error
  if (!data?.length) throw new Error("Nothing was deleted")
  shown = null
}
