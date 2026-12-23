"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Edit, Eye, EyeOff, Plus, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  deleteService,
  getAllServices,
  isOver,
  parishNow,
  saveService,
  type SpecialService,
} from "@/lib/api/special-services"
import { formatDateForDisplay, formatTime } from "@/lib/utils"

const field = "mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
const today = () => parishNow().slice(0, 10)
const blank = () => ({ title: "", service_date: "", start_time: "", note: "", show_from: today() })

function StatusBadge({ service }: { service: SpecialService }) {
  if (isOver(service)) return <Badge className="bg-gray-100 text-gray-700">Finished</Badge>
  if (service.hidden) return <Badge className="bg-yellow-100 text-yellow-800">Hidden</Badge>
  if (service.show_from > today())
    return <Badge className="bg-blue-100 text-blue-800">Shows from {formatDateForDisplay(service.show_from)}</Badge>
  return <Badge className="bg-green-100 text-green-800">On Home now</Badge>
}

export function SpecialServicesTab() {
  const [services, setServices] = useState<SpecialService[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState<number | "new" | null>(null)
  const [form, setForm] = useState(blank())
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try {
      setServices(await getAllServices())
      setFailed(false)
    } catch (error) {
      console.error("Special services could not be loaded:", error)
      setFailed(true)
    }
  }
  useEffect(() => {
    load()
  }, [])

  const set = (name: keyof ReturnType<typeof blank>, value: string) => setForm((f) => ({ ...f, [name]: value }))

  const open = (service?: SpecialService) => {
    setEditing(service ? service.id : "new")
    setForm(
      service
        ? {
            title: service.title,
            service_date: service.service_date,
            start_time: service.start_time.slice(0, 5),
            note: service.note ?? "",
            show_from: service.show_from,
          }
        : blank(),
    )
  }

  /** Runs one change, then shows the list as the database has it. */
  const run = async (change: () => Promise<void>, done: string) => {
    setSaving(true)
    try {
      await change()
      toast.success(done)
      await load()
      return true
    } catch (error) {
      console.error("Special service change failed:", error)
      toast.error("That did not save. Please try again.")
      return false
    } finally {
      setSaving(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error("Please enter the service name")
    if (isOver(form)) return toast.error("That date and time have already passed")
    if (form.show_from > form.service_date) return toast.error("“Show from” must be on or before the service date")
    const input = { ...form, title: form.title.trim(), note: form.note.trim() || null }
    const id = editing === "new" ? undefined : (editing as number)
    if (await run(() => saveService(input, id), "Special service saved")) setEditing(null)
  }

  const remove = async (service: SpecialService) => {
    if (!confirm(`Delete “${service.title}” for good? To take it off the website for now, use Hide instead.`)) return
    await run(() => deleteService(service.id), "Special service deleted")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Special Services</h2>
          <p className="text-gray-600">
            Christmas, Easter, the parish feast. Shown under the top picture on Home, and removed by itself three hours
            after the service starts.
          </p>
        </div>
        <Button onClick={() => open()} className="bg-[#7A5C36] text-white hover:bg-[#63492A]">
          <Plus className="mr-2 h-4 w-4" />
          Add Special Service
        </Button>
      </div>

      {editing !== null && (
        <Card>
          <CardHeader>
            <CardTitle>{editing === "new" ? "New special service" : "Edit special service"}</CardTitle>
            <CardDescription>Times are Ontario time.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4" aria-label="Special service">
              <div>
                <label htmlFor="ss-title" className="text-sm font-medium text-gray-700">Service name</label>
                <input id="ss-title" required maxLength={150} value={form.title} onChange={(e) => set("title", e.target.value)}
                  placeholder="Nativity Service and Holy Qurbono" className={field} />
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label htmlFor="ss-date" className="text-sm font-medium text-gray-700">Date</label>
                  <input id="ss-date" type="date" required value={form.service_date} onChange={(e) => set("service_date", e.target.value)} className={field} />
                </div>
                <div>
                  <label htmlFor="ss-time" className="text-sm font-medium text-gray-700">Start time</label>
                  <input id="ss-time" type="time" required value={form.start_time} onChange={(e) => set("start_time", e.target.value)} className={field} />
                </div>
                <div>
                  <label htmlFor="ss-from" className="text-sm font-medium text-gray-700">Show on Home from</label>
                  <input id="ss-from" type="date" required value={form.show_from} onChange={(e) => set("show_from", e.target.value)} className={field} />
                </div>
              </div>
              <div>
                <label htmlFor="ss-note" className="text-sm font-medium text-gray-700">Short note (optional)</label>
                <textarea id="ss-note" rows={2} maxLength={400} value={form.note} onChange={(e) => set("note", e.target.value)} className={field} />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={saving} className="bg-[#7A5C36] text-white hover:bg-[#63492A]">
                  {saving ? "Saving..." : "Save"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {failed ? (
            <div className="py-12 text-center text-gray-600">
              <p className="mb-4">Special services could not be loaded.</p>
              <Button variant="outline" onClick={load}>Try again</Button>
            </div>
          ) : services === null ? (
            <p className="py-12 text-center text-gray-500">Loading...</p>
          ) : services.length === 0 ? (
            <p className="py-12 text-center text-gray-500">No special services yet. Home shows nothing until you add one.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {["Service", "Date and time", "Status", "Actions"].map((h) => (
                      <th key={h} className="p-4 text-left font-medium text-gray-700">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service.id} className="border-t">
                      <td className="p-4">
                        <p className="font-medium text-gray-800">{service.title}</p>
                        {service.note && <p className="line-clamp-2 text-sm text-gray-500">{service.note}</p>}
                      </td>
                      <td className="whitespace-nowrap p-4 text-gray-600">
                        {formatDateForDisplay(service.service_date)}, {formatTime(service.start_time)}
                      </td>
                      <td className="p-4"><StatusBadge service={service} /></td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" title="Edit" disabled={saving} onClick={() => open(service)}>
                            <Edit className="h-4 w-4" /> Edit
                          </Button>
                          <Button size="sm" variant="ghost" title={service.hidden ? "Show" : "Hide"} disabled={saving}
                            onClick={() => run(() => saveService({ hidden: !service.hidden }, service.id),
                              service.hidden ? "It can be seen on the website again" : "Hidden from the website")}>
                            {service.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            {service.hidden ? "Show" : "Hide"}
                          </Button>
                          <Button size="sm" variant="ghost" title="Delete" disabled={saving} onClick={() => remove(service)}
                            className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" /> Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
