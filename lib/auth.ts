import { supabase } from "./supabase"

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  username: string
  email: string
}

/**
 * Admin sign-in through Supabase Auth. Passwords are checked by Supabase and
 * never reach this code's database tables. Being signed in is not enough: the
 * account must also be listed in admin_users, and the database checks that again
 * on every read and write.
 */
class AuthService {
  private currentUser: AuthUser | null = null

  constructor() {
    if (typeof window !== "undefined") {
      // Left over from the old login.
      localStorage.removeItem("church_admin_user")
      supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") this.currentUser = null
      })
    }
  }

  async login(credentials: LoginCredentials): Promise<{ success: boolean; user?: AuthUser; error?: string }> {
    const { error } = await supabase.auth.signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    })

    if (error) {
      const tooMany = error.status === 429
      const badLogin = error.status === 400
      return {
        success: false,
        error: tooMany
          ? "Too many attempts. Please wait a few minutes and try again."
          : badLogin
            ? "Invalid email or password"
            : "Sign-in is not available right now. Please try again.",
      }
    }

    const user = await this.verify()
    if (!user) {
      await this.logout()
      return { success: false, error: "This account does not have admin access" }
    }
    return { success: true, user }
  }

  /** Asks the server whether the visitor is a signed-in admin. */
  async verify(): Promise<AuthUser | null> {
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user?.email) return (this.currentUser = null)

    const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin")
    if (adminError || isAdmin !== true) return (this.currentUser = null)

    const email = data.user.email
    const name = data.user.user_metadata?.name
    this.currentUser = {
      id: data.user.id,
      email,
      username: typeof name === "string" && name ? name : email.split("@")[0],
    }
    return this.currentUser
  }

  async logout(): Promise<void> {
    this.currentUser = null
    await supabase.auth.signOut({ scope: "local" })
  }

  /** Available once AdminAuthGuard has verified the visitor. */
  getCurrentUser(): AuthUser | null {
    return this.currentUser
  }
}

export const authService = new AuthService()
