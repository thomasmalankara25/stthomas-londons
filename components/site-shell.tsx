"use client"

import type React from "react"
import { usePathname } from "next/navigation"
import { Toaster } from "sonner"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ScrollToTop } from "@/components/scroll-to-top"

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith("/admin")

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col">
        {!isAdminRoute && <Navigation />}
        <main className="flex-1 overflow-x-clip">{children}</main>
        {!isAdminRoute && <Footer />}
      </div>
      <Toaster richColors position="top-center" />
    </>
  )
}
