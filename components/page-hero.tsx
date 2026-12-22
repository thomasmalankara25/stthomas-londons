import Image from "next/image"

/** The brown page heading used across the site. */
export function PageHero({ label, title, text }: { label: string; title: string; text: string }) {
  return (
    <section className="relative bg-[#a67c52] py-16 md:py-24 overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-full opacity-20">
        <Image
          src="/images/lines-overlay-pattern.png"
          alt=""
          fill
          className="object-cover object-center"
          style={{ mixBlendMode: "overlay" }}
        />
      </div>
      <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="w-12 h-px bg-white/60"></div>
          <span className="text-white/90 text-sm font-medium tracking-wide">{label}</span>
          <div className="w-12 h-px bg-white/60"></div>
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">{title}</h1>
        <p className="text-white/90 text-lg max-w-3xl mx-auto leading-relaxed">{text}</p>
      </div>
    </section>
  )
}
