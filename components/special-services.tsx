"use client"

import { useEffect, useState } from "react"
import { CalendarDays, Clock } from "lucide-react"
import { getCurrentServices, parishNow, type SpecialService } from "@/lib/api/special-services"
import { formatTime, parseLocalDate } from "@/lib/utils"

function countdown(date: string): string {
  const today = parseLocalDate(parishNow().slice(0, 10)).getTime()
  const days = Math.round((parseLocalDate(date).getTime() - today) / 86_400_000)
  if (days <= 0) return "Today"
  return days === 1 ? "Tomorrow" : `In ${days} days`
}

/** Highlighted services on Home. Shows nothing at all when there are none. */
export function SpecialServices() {
  const [services, setServices] = useState<SpecialService[]>([])

  useEffect(() => {
    let live = true
    const load = () => getCurrentServices().then((list) => live && setServices(list))
    load()
    // Keeps the countdown right, and removes a finished service, on a page left open.
    const timer = setInterval(load, 10 * 60 * 1000)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [])

  if (services.length === 0) return null

  return (
    <section aria-labelledby="special-services" className="special-band relative overflow-hidden text-white">
      <div className="container relative z-10 mx-auto px-4 py-10 md:px-8 md:py-12">
        <div className="mb-6 flex items-center justify-center gap-4 md:justify-start">
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#E9C987]" aria-hidden="true">
            <path d="M10.5 2h3v5h5v3h-5v12h-3V10h-5V7h5z" />
          </svg>
          <h2 id="special-services" className="text-base font-semibold tracking-wide text-[#F0D7A4]">
            {services.length > 1 ? "Special Services" : "Special Service"}
          </h2>
          <div className="hidden h-px flex-1 bg-gradient-to-r from-[#D8B36A]/70 to-transparent md:block" />
        </div>
        <ul className="divide-y divide-[#D8B36A]/30">
          {services.map((service) => {
            const day = parseLocalDate(service.service_date)
            return (
              <li
                key={service.id}
                className="flex flex-col items-center gap-5 py-6 text-center first:pt-0 last:pb-0 md:flex-row md:gap-8 md:text-left"
              >
                <div
                  className="w-24 shrink-0 overflow-hidden rounded-xl border border-[#D8B36A] text-center"
                  aria-hidden="true"
                >
                  <div className="bg-[#D8B36A] py-1 text-sm font-semibold uppercase tracking-wide text-[#3B0E16]">
                    {day.toLocaleDateString("en-CA", { month: "short" }).replace(".", "")}
                  </div>
                  <div className="bg-black/20 py-2 text-4xl font-bold leading-none">{day.getDate()}</div>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-2xl font-bold leading-tight md:text-[2rem]">{service.title}</h3>
                  <p className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-lg md:justify-start">
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-5 w-5 text-[#E9C987]" aria-hidden="true" />
                      {day.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" })}
                    </span>
                    <span className="flex items-center gap-2 font-semibold">
                      <Clock className="h-5 w-5 text-[#E9C987]" aria-hidden="true" />
                      {formatTime(service.start_time)}
                    </span>
                  </p>
                  {service.note && (
                    <p className="mt-3 whitespace-pre-line break-words leading-relaxed text-white/90">{service.note}</p>
                  )}
                </div>
                <div className="shrink-0 rounded-full border border-[#D8B36A] px-5 py-2 text-sm font-semibold text-[#F0D7A4]">
                  {countdown(service.service_date)}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
