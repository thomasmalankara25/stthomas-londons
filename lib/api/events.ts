import { supabase } from "../supabase"
import type { Event, EventRegistration } from "../supabase"
import { formatDateToLocal, normalizeDateForDatabase } from "../utils"

export interface CreateEventData {
  title: string
  description: string
  date: string
  end_date?: string | null
  time: string
  location: string
  category: string
  attendees: string
  status: "draft" | "upcoming" | "hidden"
  image_url?: string
  registration_form?: {
    enabled: boolean
    fields: any[]
  }
}

export interface UpdateEventData extends Partial<CreateEventData> {
  id: number
}

export interface RegistrationData {
  event_id: number
  registration_data: Record<string, string | string[]>
}

export class EventsService {
  async getAll(): Promise<Event[]> {
    const { data, error } = await supabase.from("events").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching events:", error)
      throw new Error("Failed to fetch events")
    }

    return data || []
  }

  async getUpcoming(): Promise<Event[]> {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("status", "upcoming")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching upcoming events:", error)
      throw new Error("Failed to fetch upcoming events")
    }

    return data || []
  }

  async getById(id: number): Promise<Event | null> {
    const { data, error } = await supabase.from("events").select("*").eq("id", id).maybeSingle()

    if (error) {
      console.error("Error fetching event by id:", error)
      return null
    }

    return data
  }

  async create(eventData: CreateEventData): Promise<Event> {
    const dataToInsert = {
      ...eventData,
      date: normalizeDateForDatabase(eventData.date),
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase.from("events").insert([dataToInsert]).select().single()

    if (error) {
      console.error("Error creating event:", error)
      throw new Error("Failed to create event")
    }

    return data
  }

  async update(updateData: UpdateEventData): Promise<Event> {
    const { id, ...dataToUpdate } = updateData

    const finalData = {
      ...dataToUpdate,
      date: dataToUpdate.date ? normalizeDateForDatabase(dataToUpdate.date) : undefined,
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase.from("events").update(finalData).eq("id", id).select().single()

    if (error) {
      console.error("Error updating event:", error)
      throw new Error("Failed to update event")
    }

    return data
  }

  /** Hides a published event from the website, or shows it again. Changes nothing else about it. */
  async setHidden(id: number, hidden: boolean): Promise<Event> {
    const { data, error } = await supabase
      .from("events")
      .update({ status: hidden ? "hidden" : "upcoming" })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Error changing event visibility:", error)
      throw new Error("Failed to change event visibility")
    }

    return data
  }

  async delete(id: number): Promise<void> {
    const { error } = await supabase.from("events").delete().eq("id", id)

    if (error) {
      console.error("Error deleting event:", error)
      throw new Error("Failed to delete event")
    }
  }

  async registerForEvent(registrationData: RegistrationData): Promise<void> {
    // Visitors may add a registration but never read registrations back,
    // so do not ask the database to return the new row.
    const { error } = await supabase.from("event_registrations").insert([registrationData])

    if (error) {
      console.error("Error registering for event:", error)
      throw new Error("Failed to register for event")
    }
  }

  async getEventRegistrations(eventId: number): Promise<EventRegistration[]> {
    try {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("*")
        .eq("event_id", eventId)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching event registrations:", error)
        return []
      }

      return data || []
    } catch (error) {
      console.error("Error in getEventRegistrations:", error)
      return []
    }
  }

  async getAllRegistrations(): Promise<EventRegistration[]> {
    try {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching all event registrations:", error)
        return []
      }

      return data || []
    } catch (error) {
      console.error("Error in getAllRegistrations:", error)
      return []
    }
  }

  async getByCategory(category: string): Promise<Event[]> {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("category", category)
      .eq("status", "upcoming")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching events by category:", error)
      throw new Error("Failed to fetch events by category")
    }

    return data || []
  }
}

export const eventsService = new EventsService()

// Standalone functions for direct use in components
export const getEventById = async (id: string): Promise<Event | null> => {
  const numericId = parseInt(id, 10)
  if (isNaN(numericId)) {
    return null
  }
  return eventsService.getById(numericId)
}

export const getAllEvents = async (): Promise<Event[]> => {
  return eventsService.getAll()
}

export const getUpcomingEvents = async (): Promise<Event[]> => {
  return eventsService.getUpcoming()
}
