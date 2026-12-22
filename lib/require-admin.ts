import { createClient } from "@supabase/supabase-js"
import { supabaseAnonKey, supabaseUrl } from "./supabase"

/** Server only: true when the request carries the sign-in token of a listed admin. */
export async function isAdminRequest(request: Request): Promise<boolean> {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return false

  // A client that acts as the caller, so the database decides who they are.
  const client = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: user, error: userError } = await client.auth.getUser(token)
  if (userError || !user.user) return false

  const { data: isAdmin, error } = await client.rpc("is_admin")
  return !error && isAdmin === true
}
