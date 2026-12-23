import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Convert a date string to local date string without timezone issues
 * This ensures the date displayed matches what was stored in the database
 */
// export function formatDateToLocal(dateString: string): string {
//   if (!dateString) return ''
  
//   try {
//     // Create a date object from the string
//     const date = new Date(dateString)
    
//     // Check if the date is valid
//     if (isNaN(date.getTime())) {
//       return dateString
//     }
    
//     // Format as YYYY-MM-DD in local timezone
//     const year = date.getFullYear()
//     const month = String(date.getMonth() + 1).padStart(2, '0')
//     const day = String(date.getDate()).padStart(2, '0')
    
//     return `${year}-${month}-${day}`
//   } catch (error) {
//     console.error('Error formatting date:', error)
//     return dateString
//   }
// }
export function formatDateToLocal(dateString: string): string {
  if (!dateString) return ''
  try {
    // Force parsing in local timezone
    const date = new Date(`${dateString}T00:00:00`)

    if (isNaN(date.getTime())) {
      return dateString
    }

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  } catch (error) {
    console.error('Error formatting date:', error)
    return dateString
  }
}

/**
 * Convert a date string to a display-friendly format
 */
export function formatDateForDisplay(dateString: string): string {
  if (!dateString) return ''
  
  try {
    const date = parseLocalDate(dateString)
    
    if (isNaN(date.getTime())) {
      return dateString
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch (error) {
    console.error('Error formatting date for display:', error)
    return dateString
  }
}

/**
 * Ensure a date string is properly formatted for database storage
 */
// export function normalizeDateForDatabase(dateString: string): string {
//   if (!dateString) return ''
  
//   try {
//     const date = new Date(dateString)
    
//     if (isNaN(date.getTime())) {
//       return dateString
//     }
    
//     // Return the date in YYYY-MM-DD format
//     const year = date.getFullYear()
//     const month = String(date.getMonth() + 1).padStart(2, '0')
//     const day = String(date.getDate()).padStart(2, '0')
    
//     return `${year}-${month}-${day}`
//   } catch (error) {
//     console.error('Error normalizing date:', error)
//     return dateString
//   }
// }
export function normalizeDateForDatabase(dateString: string): string {
  if (!dateString) return ''

  try {
    // If already in YYYY-MM-DD format, return directly
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString
    }

    const date = new Date(dateString)

    if (isNaN(date.getTime())) {
      return dateString
    }

    // Use toISOString to avoid timezone issues
    return date.toISOString().split('T')[0]
  } catch (error) {
    console.error('Error normalizing date:', error)
    return dateString
  }
}
/** Today in the parish's time zone, as YYYY-MM-DD. */
export function parishToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

/**
 * Splits events into those still to come (soonest first) and the rest (newest
 * first). An event without a usable date is never called upcoming.
 */
export function splitEventsByDate<T extends { date?: string; event_date?: string }>(
  events: T[],
  today: string = parishToday(),
): { upcoming: T[]; past: T[] } {
  const day = (event: T) => {
    const value = (event.event_date || event.date || "").slice(0, 10)
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ""
  }
  return {
    upcoming: events.filter((e) => day(e) >= today).sort((a, b) => day(a).localeCompare(day(b))),
    past: events.filter((e) => day(e) < today).sort((a, b) => day(b).localeCompare(day(a))),
  }
}

/** JavaScript reads a bare YYYY-MM-DD as UTC, which shows the day before in Ontario. */
export function parseLocalDate(value: string): Date {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
}

/**
 * One CSV cell. A leading = + - or @ would run as a formula in Excel, and these
 * values come from public forms, so such text is marked as plain text.
 */
export function csvCell(value: unknown): string {
  const raw = Array.isArray(value) ? value.join("; ") : String(value ?? "")
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  return `"${safe.replace(/"/g, '""')}"`
}

/**
 * One way of writing times: 02:30 PM, 14:30, 9.30 PM and 21:30:00 all become
 * 2:30 p.m. style. Anything else ("After Mass") is returned as it was typed.
 */
export function formatTime(value: string | null | undefined): string {
  const text = (value ?? "").trim()
  const match = /^(\d{1,2})(?:[:.](\d{2}))?(?::\d{2})?\s*(?:([ap])\.?\s*m\.?)?$/i.exec(text)
  if (!match || (!match[2] && !match[3])) return text
  let hour = Number(match[1])
  const half = match[3]?.toLowerCase()
  if (hour > 23 || Number(match[2] ?? 0) > 59 || (half && (hour < 1 || hour > 12))) return text
  const afternoon = half ? half === "p" : hour >= 12
  hour = hour % 12 || 12
  return `${hour}:${match[2] ?? "00"} ${afternoon ? "p.m." : "a.m."}`
}
