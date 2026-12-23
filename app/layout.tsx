import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { SiteShell } from "@/components/site-shell"
import { SITE_NAME, SITE_URL } from "@/lib/site"

const inter = Inter({ subsets: ["latin"] })

const description =
  "Syro-Malankara Catholic parish serving London and Dorchester, Ontario. Holy Qurbono times, events, catechism and parish life at 1669 Richmond St, Dorchester."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}, London, Ontario`, template: `%s | ${SITE_NAME}` },
  description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME}, London, Ontario`,
    description,
    locale: "en_CA",
    images: ["/images/malankara-logo.png"],
  },
}

export const viewport: Viewport = { themeColor: "#A67C52" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
