import type { Metadata } from "next"
import { PageHero } from "@/components/page-hero"
import { ParishContact } from "@/components/parish-contact"

export const metadata: Metadata = { title: "Contact" }

export default function Contact() {
  return (
    <div className="flex flex-col">
      <PageHero page="contact" label="Visit Us" title="Contact" text="Everyone is welcome. Come and pray with us, or write to the parish." />
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <ParishContact />
        </div>
      </section>
    </div>
  )
}
