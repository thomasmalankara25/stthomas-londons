import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/about", "/community", "/events", "/news", "/gallery", "/register", "/contact", "/privacy"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }))
}
