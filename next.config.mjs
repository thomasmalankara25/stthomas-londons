/** @type {import('next').NextConfig} */

const supabaseOrigin = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bnnyldxlkpqxefvysagh.supabase.co",
).origin
const isDev = process.env.NODE_ENV !== "production"

// Limits what a page may load or send. If a new outside service is added
// (for example a donation widget), its address must be added here.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' https:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseOrigin} https://thomasbucket26.s3.amazonaws.com https://thomasbucket26.s3.us-east-2.amazonaws.com${isDev ? " ws:" : ""}`,
  // Players and maps: the YouTube privacy player on Gallery, and Google Maps on Contact.
  "frame-src https://www.youtube-nocookie.com https://www.google.com/maps",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
]

const nextConfig = {
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ]
  },
}

export default nextConfig
