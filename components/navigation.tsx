"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { SiteLogos } from "@/components/site-logos"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { MobileMenu } from "@/components/mobile-menu"
import { motion } from "framer-motion"
import {
  headerVariants,
  buttonVariants,
} from "@/lib/animations"

interface NavigationItem {
  href: string
  label: string
  description?: string
}

const navigationItems: NavigationItem[] = [
  { href: "/", label: "HOME", description: "Welcome to our church" },
  { href: "/about", label: "ABOUT US", description: "Learn about our history" },
  { href: "/community", label: "COMMUNITY", description: "Join our community" },
  { href: "/events", label: "EVENTS", description: "Upcoming events" },
  { href: "/news", label: "NEWS", description: "Latest updates" },
  { href: "/gallery", label: "GALLERY", description: "Photos and videos" },
  { href: "/contact", label: "CONTACT", description: "Find us" },
]

export function Navigation() {
  const pathname = usePathname()
  const [isScrolled, setIsScrolled] = useState(false)

  // Handle scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname.startsWith(href)
  }

  return (
    <motion.header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? "bg-white/95 backdrop-blur-md shadow-lg" 
          : "bg-white shadow-sm"
      }`}
      variants={headerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="container mx-auto px-4 md:px-8 py-2.5 flex justify-between items-center">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex items-center gap-2 min-[360px]:gap-3">
              <SiteLogos
                both={pathname === "/"}
                className="gap-1.5 min-[360px]:gap-2"
                size="h-9 w-9 min-[360px]:h-[52px] min-[360px]:w-[52px] min-[390px]:h-14 min-[390px]:w-14 sm:h-[72px] sm:w-[72px] xl:h-20 xl:w-20"
              />
              <div className="flex flex-col">
                <motion.div
                  className="whitespace-nowrap text-sm leading-tight min-[390px]:text-base min-[390px]:leading-tight sm:text-lg lg:text-[15px] xl:text-lg font-bold text-[#8B6F47] tracking-wider group-hover:text-[#A67C52] transition-colors duration-200"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  {/* Two lines on phones, where the logos leave less room. */}
                  St. Thomas <br className="sm:hidden" />
                  Syro-Malankara
                </motion.div>
                <motion.div
                  className="text-xs text-[#8B6F47] tracking-[0.2em] font-medium group-hover:text-[#A67C52] transition-colors duration-200"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.4 }}
                >
                  CATHOLIC PARISH
                </motion.div>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Desktop Navigation */}
        <motion.nav
          className="hidden lg:flex items-center gap-4 xl:gap-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, staggerChildren: 0.1 }}
        >
          {navigationItems.map((item, index) => (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
              className="relative group"
            >
              <Link
                href={item.href}
                className={`whitespace-nowrap text-sm font-medium tracking-wide transition-all duration-200 hover:text-[#8B6F47] relative ${
                  isActive(item.href) 
                    ? "text-[#8B6F47]" 
                    : "text-gray-700"
                }`}
              >
                {item.label}
                {/* Active indicator */}
                {isActive(item.href) && (
                  <motion.div
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#8B6F47]"
                    layoutId="activeTab"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                {/* Hover indicator */}
                <motion.div
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#A67C52] scale-x-0 group-hover:scale-x-100 transition-transform duration-200"
                />
              </Link>
              
              {/* Tooltip */}
              {item.description && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  {item.description}
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              )}
            </motion.div>
          ))}
        </motion.nav>

        {/* Right Side Actions */}
        <motion.div
          className="flex items-center gap-4 lg:hidden"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Donate Button - Temporarily Hidden */}
          {/* <motion.div 
            variants={buttonVariants} 
            whileHover="hover" 
            whileTap="tap"
            className="hidden md:block"
          >
            <Button variant="parish" size="site">
              DONATE FUND
            </Button>
          </motion.div> */}
          
          {/* Mobile Menu */}
          <MobileMenu />
        </motion.div>
      </div>
    </motion.header>
  )
} 