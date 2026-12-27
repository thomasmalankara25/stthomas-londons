import Image from "next/image"
import { cn } from "@/lib/utils"

interface SiteLogosProps {
  /** Adds the Syro-Malankara logo beside the parish logo. Used on Home and in the admin area. */
  both: boolean
  /** Height and width of each logo. Both always share it, so neither looks smaller. */
  size: string
  className?: string
}

/** The parish logo, which comes first everywhere on the site. */
export function SiteLogos({ both, size, className }: SiteLogosProps) {
  return (
    <div className={cn("flex shrink-0 items-center gap-2", className)}>
      <Image
        src="/images/church-logo.webp"
        alt="St. Thomas Syro-Malankara Catholic Parish, London, Canada"
        width={400}
        height={400}
        priority
        className={cn("rounded-full object-contain", size)}
      />
      {both && (
        <Image
          src="/images/malankara-logo.png"
          alt="Malankara Catholic Church Logo"
          width={306}
          height={311}
          priority
          className={cn("rounded-full object-contain", size)}
        />
      )}
    </div>
  )
}
