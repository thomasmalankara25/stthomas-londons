import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/page-hero"

export const metadata: Metadata = { title: "Privacy" }

const sections = [
  {
    title: "What we collect",
    text: "Only what you type into our forms. The membership form asks for names, contact details, home address, and birth and sacrament dates for you and your family. Event forms ask for the details that event needs. You can read the rest of this website without giving us any information.",
  },
  {
    title: "How we use it",
    text: "We use your details to keep parish records, to contact your family, and to plan events. We do not sell them or use them for advertising.",
  },
  {
    title: "Who can see it",
    text: "Parish administrators, who must sign in. Our website and database are run by outside hosting companies that store the information for us, and their computers may be outside Canada.",
  },
  {
    title: "Children",
    text: "Please have a parent or guardian fill in the form for anyone under 18.",
  },
]

export default function Privacy() {
  return (
    <div className="flex flex-col">
      <PageHero label="Your Information" title="Privacy" text="How our parish looks after the details you share with us." />
      <section className="py-16 bg-white">
        <div className="container mx-auto max-w-3xl px-4 md:px-8 space-y-10">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="mb-3 text-2xl font-bold text-gray-800">{section.title}</h2>
              <p className="text-gray-600 leading-relaxed">{section.text}</p>
            </div>
          ))}
          <div>
            <h2 className="mb-3 text-2xl font-bold text-gray-800">See, correct or remove your details</h2>
            <p className="text-gray-600 leading-relaxed">
              Write to the parish at any time using the address on our{" "}
              <Link href="/contact" className="font-medium text-[#8B6F47] underline">
                contact page
              </Link>
              . Some sacrament records may need to be kept by the Church.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
