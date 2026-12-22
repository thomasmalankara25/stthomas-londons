import { type NextRequest, NextResponse } from "next/server"
import { membershipService } from "@/lib/api/membership"
import { parseMembership, ValidationError } from "@/lib/membership-validation"

const MAX_BODY = 50_000
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 10

// Slows down repeated submissions. Each server copy counts separately, so this
// is a first barrier and not a guarantee.
const recent = new Map<string, number[]>()

function tooMany(ip: string): boolean {
  const now = Date.now()
  if (recent.size > 1000) {
    for (const [key, times] of recent) if (times.every((t) => now - t > WINDOW_MS)) recent.delete(key)
  }
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  times.push(now)
  recent.set(ip, times)
  return times.length > MAX_PER_WINDOW
}

// There is no GET here on purpose. Administrators read registrations from the
// database with their own sign-in, on /admin/membership.
export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown"
  if (tooMany(ip)) {
    return NextResponse.json({ error: "Too many submissions. Please try again in 10 minutes." }, { status: 429 })
  }

  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY) throw new ValidationError("The form is too large")

    let body: Record<string, unknown>
    try {
      body = JSON.parse(raw)
    } catch {
      throw new ValidationError("The form could not be read")
    }

    // Spam trap: people never see this field. Answer normally, save nothing.
    if (!body?.leaveEmpty) await membershipService.create(parseMembership(body))

    return NextResponse.json({ message: "Registration submitted successfully" }, { status: 201 })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error("Error creating membership registration:", error instanceof Error ? error.message : error)
    return NextResponse.json({ error: "We could not save your registration. Please try again." }, { status: 500 })
  }
}
