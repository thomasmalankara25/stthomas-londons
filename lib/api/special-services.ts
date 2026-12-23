import { supabase } from "../supabase"

export interface SpecialService {
  id: number
  title: string
  service_date: string
  start_time: string
  note: string | null
  show_from: string
  hidden: boolean
}

export type SpecialServiceInput = Omit<SpecialService, "id">

const COLUMNS = "id, title, service_date, start_time, note, show_from, hidden"

/** Clock time in Ontario as YYYY-MM-DDTHH:MM, which sorts and compares as text. */
export function parishNow(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00"
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`
}

/** The same rule as the database: a service is over three hours after it starts. */
export function isOver(service: Pick<SpecialService, "service_date" | "start_time">, now: Date = new Date()): boolean {
  const threeHoursAgo = parishNow(new Date(now.getTime() - 3 * 60 * 60 * 1000))
  return `${service.service_date}T${service.start_time.slice(0, 5)}` <= threeHoursAgo
}

/** Visitors: what to show on Home now, soonest first. Never throws, so Home always loads. */
export async function getCurrentServices(): Promise<SpecialService[]> {
  const { data, error } = await supabase
    .from("special_services")
    .select(COLUMNS)
    .order("service_date")
    .order("start_time")
  if (error) {
    console.error("Special services could not be loaded:", error.message)
    return []
  }
  // A signed-in administrator can read every row, so apply the visitor rule here too.
  const today = parishNow().slice(0, 10)
  return (data ?? []).filter((s) => !s.hidden && s.show_from <= today && !isOver(s))
}

export async function getAllServices(): Promise<SpecialService[]> {
  const { data, error } = await supabase
    .from("special_services")
    .select(COLUMNS)
    .order("service_date", { ascending: false })
    .order("start_time", { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function saveService(input: Partial<SpecialServiceInput>, id?: number): Promise<void> {
  const row = { ...input, updated_at: new Date().toISOString() }
  const query = id
    ? supabase.from("special_services").update(row).eq("id", id)
    : supabase.from("special_services").insert(row)
  const { data, error } = await query.select("id")
  if (error) throw error
  if (!data?.length) throw new Error("Nothing was saved")
}

export async function deleteService(id: number): Promise<void> {
  const { data, error } = await supabase.from("special_services").delete().eq("id", id).select("id")
  if (error) throw error
  if (!data?.length) throw new Error("Nothing was deleted")
}
