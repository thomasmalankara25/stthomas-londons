import DOMPurify from "dompurify"

/**
 * Cleans rich text before it is placed in a page, so a news item or event can
 * never run code or show a fake form. The text is always loaded in the browser;
 * without a browser there is nothing to clean with, so nothing is returned.
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html || typeof window === "undefined") return ""
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["form", "input", "button", "select", "textarea", "style", "iframe"],
    ADD_ATTR: ["target"],
  })
}
