"use client"

import { useEffect, useState } from "react"
import { formatTime } from "@/lib/utils"
import { type MassSettings, massService } from "@/lib/api/mass"

/** Contact details from Admin > Settings, so they are changed in one place. */
export function ParishContact() {
  const [settings, setSettings] = useState<MassSettings | null>(null)

  const [ready, setReady] = useState(false) // the map waits for the address, so it loads once

  useEffect(() => {
    massService
      .getSettings()
      .then(setSettings)
      .finally(() => setReady(true))
  }, [])

  const address = (settings?.address || "1669 Richmond St, Dorchester, ON N0L 1G4").trim()
  const items = [
    {
      title: "Address",
      body: (
        <>
          <p className="text-gray-600 leading-relaxed">{address}</p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block font-medium text-[#8B6F47] underline"
          >
            Get directions
          </a>
        </>
      ),
    },
    settings?.mass_time && {
      title: "Sunday Holy Mass",
      body: <p className="text-gray-600 leading-relaxed">{formatTime(settings.mass_time)}</p>,
    },
    settings?.email && {
      title: "Email",
      body: (
        <a href={`mailto:${settings.email}`} className="break-words font-medium text-[#8B6F47] underline">
          {settings.email}
        </a>
      ),
    },
  ].filter((item) => !!item)

  return (
    <>
      <div className="grid gap-8 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.title} className="rounded-[20px] bg-[#F5F1EB] p-8 text-center">
            <h2 className="mb-3 text-xl font-semibold text-gray-800">{item.title}</h2>
            {item.body}
          </div>
        ))}
      </div>

      <section aria-labelledby="map-heading" className="mt-16">
        <h2 id="map-heading" className="mb-8 text-center text-3xl font-bold leading-tight text-gray-800 md:text-[2.5rem]">
          Find Us
        </h2>
        <div className="h-[360px] overflow-hidden rounded-[20px] bg-[#F5F1EB] md:h-[460px]">
          {ready && (
            <iframe
              src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`}
              title={`Map: ${address}`}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
        </div>
      </section>
    </>
  )
}
