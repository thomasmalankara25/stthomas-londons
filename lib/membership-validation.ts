import type { MembershipRegistrationData } from "./api/membership"
import type { AdditionalMember } from "./supabase"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_MEMBERS = 20

export class ValidationError extends Error {}

function text(value: unknown, label: string, max: number, required = false): string | undefined {
  if (value === undefined || value === null || value === "") {
    if (required) throw new ValidationError(`${label} is required`)
    return undefined
  }
  if (typeof value !== "string") throw new ValidationError(`${label} is not valid`)
  const trimmed = value.trim()
  if (!trimmed && required) throw new ValidationError(`${label} is required`)
  if (trimmed.length > max) throw new ValidationError(`${label} is too long`)
  return trimmed || undefined
}

function email(value: unknown, label: string, required = false): string | undefined {
  const result = text(value, label, 255, required)
  if (result && !EMAIL.test(result)) throw new ValidationError(`${label} is not valid`)
  return result
}

function date(value: unknown, label: string): string | undefined {
  const result = text(value, label, 10)
  if (!result) return undefined
  const parsed = new Date(`${result}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(result) || isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== result) {
    throw new ValidationError(`${label} is not a valid date`)
  }
  return result
}

/** Keeps only known fields, so a visitor can never set the status or notes. */
export function parseMembership(body: unknown): MembershipRegistrationData {
  if (typeof body !== "object" || body === null) throw new ValidationError("The form could not be read")
  const b = body as Record<string, unknown>

  const members = b.additionalMembers ?? []
  if (!Array.isArray(members) || members.length > MAX_MEMBERS) {
    throw new ValidationError(`Please add no more than ${MAX_MEMBERS} family members`)
  }

  return {
    email: email(b.email, "Email", true)!,
    primaryMemberName: text(b.primaryMemberName, "Primary member name", 255, true)!,
    contactNumber: text(b.contactNumber, "Contact number", 20, true)!,
    homeAddress: text(b.homeAddress, "Home address", 500, true)!,
    dateOfBirth: date(b.dateOfBirth, "Date of birth"),
    dateOfBaptism: date(b.dateOfBaptism, "Date of baptism"),
    dateOfConfirmation: date(b.dateOfConfirmation, "Date of confirmation"),
    dateOfMarriage: date(b.dateOfMarriage, "Date of marriage"),
    spouseName: text(b.spouseName, "Spouse name", 255),
    spouseEmail: email(b.spouseEmail, "Spouse email"),
    spouseContactNumber: text(b.spouseContactNumber, "Spouse contact number", 20),
    spouseDateOfBirth: date(b.spouseDateOfBirth, "Spouse date of birth"),
    spouseDateOfBaptism: date(b.spouseDateOfBaptism, "Spouse date of baptism"),
    spouseDateOfConfirmation: date(b.spouseDateOfConfirmation, "Spouse date of confirmation"),
    additionalMembers: members.map((member): AdditionalMember => {
      const m = (typeof member === "object" && member !== null ? member : {}) as Record<string, unknown>
      return {
        name: text(m.name, "Family member name", 255, true)!,
        dateOfBirth: date(m.dateOfBirth, "Family member date of birth") ?? "",
        dateOfBaptism: date(m.dateOfBaptism, "Family member date of baptism") ?? "",
        dateOfConfirmation: date(m.dateOfConfirmation, "Family member date of confirmation") ?? "",
      }
    }),
  }
}
