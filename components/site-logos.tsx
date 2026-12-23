import Image from "next/image"
import { cn } from "@/lib/utils"

interface SiteLogosProps {
  /** Adds the Syro-Malankara logo beside the parish logo. Used on Home and in the admin area. */
  both: boolean
  parishClassName: string
  malankaraClassName?: string
  className?: string
}

/** The parish logo, which comes first everywhere on the site. */
export function SiteLogos({ both, parishClassName, malankaraClassName, className }: SiteLogosProps) {
  return (
    <div className={cn("flex shrink-0 items-center gap-2", className)}>
      <Image
        src="/images/church-logo.webp"
        alt="St. Thomas Malankara Catholic Parish, London"
        width={400}
        height={400}
        priority
        className={cn("object-contain", parishClassName)}
      />
      {both && (
        <Image
          src="/images/malankara-logo.png"
          alt="Malankara Catholic Church Logo"
          width={64}
          height={64}
          className={cn("object-contain", malankaraClassName)}
        />
      )}
    </div>
  )
}
