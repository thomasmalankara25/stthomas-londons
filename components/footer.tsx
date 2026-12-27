"use client"

import { usePathname } from "next/navigation"
import { Facebook, Instagram, Youtube } from "lucide-react"

export function Footer() {
  // Both logos on Home; the parish logo alone on every other page.
  const isHome = usePathname() === "/"
  return (
    <footer className="bg-[#2c1810] text-white">
      <div className="container mx-auto px-4 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[2fr_1fr_1fr]">
          {/* Church Info */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <img
                src="/images/church-logo.webp"
                alt="St. Thomas Syro-Malankara Catholic Parish, London, Canada"
                width={400}
                height={400}
                className="h-24 w-24 shrink-0"
              />
              <div className="flex items-center gap-3">
                {isHome && (
                  <img src="/images/malankara-logo.png" alt="Malankara Logo" className="h-24 w-24 shrink-0 rounded-full object-contain" />
                )}
                <div>
                  <h3 className="text-lg font-semibold">St. Thomas Syro-Malankara</h3>
                  <p className="text-sm text-gray-300">Catholic Parish, London, Canada</p>
                </div>
              </div>
            </div>
            <p className="text-gray-300 text-sm">A community of faith, hope, and love serving the Lord together.</p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-[#d4af37]">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/" className="text-gray-300 hover:text-[#d4af37] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/about" className="text-gray-300 hover:text-[#d4af37] transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="/events" className="text-gray-300 hover:text-[#d4af37] transition-colors">
                  Events
                </a>
              </li>
              <li>
                <a href="/news" className="text-gray-300 hover:text-[#d4af37] transition-colors">
                  News
                </a>
              </li>
              <li>
                <a href="/community" className="text-gray-300 hover:text-[#d4af37] transition-colors">
                  Community
                </a>
              </li>
              <li>
                <a href="/register" className="text-gray-300 hover:text-[#d4af37] transition-colors">
                  Register
                </a>
              </li>
              <li>
                <a href="/contact" className="text-gray-300 hover:text-[#d4af37] transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-[#d4af37]">Follow Us</h4>
            <div className="flex space-x-4">
              <a
                href="https://www.facebook.com/profile.php?id=100081745983183"
                className="bg-[#d4af37] p-2 rounded-full hover:bg-[#b8941f] transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5 text-[#2c1810]" />
              </a>
              <a
                href="https://www.instagram.com/st.thomassmc"
                className="bg-[#d4af37] p-2 rounded-full hover:bg-[#b8941f] transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5 text-[#2c1810]" />
              </a>
              <a
                href="https://www.youtube.com/@malankaracatholiclondonON"
                className="bg-[#d4af37] p-2 rounded-full hover:bg-[#b8941f] transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5 text-[#2c1810]" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center">
          <p className="text-gray-400 text-sm" suppressHydrationWarning>
            © {new Date().getFullYear()} St. Thomas Syro-Malankara Catholic Parish, London, Canada. All rights reserved.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <span className="text-sm text-gray-300">Powered by:</span>
            <a
              href="https://halenza.ca/"
              target="_blank"
              rel="noopener"
              className="rounded-sm transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
            >
              <img
                src="/images/halenza-logo.png"
                alt="Halenza Technologies (opens in a new tab)"
                width={688}
                height={160}
                className="h-11 w-auto"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
