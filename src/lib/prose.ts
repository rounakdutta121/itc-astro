/**
 * Page text imported from WordPress (page JSON "contentHtml", written by
 * scripts/import-itc-content.mjs and tidied by scripts/clean-content.mjs). The import already
 * removed scripts, inline styles and the boilerplate line, turned H1s into H2s and fixed the
 * links. Here it is made safe and tidy for the page: no event-handler attributes or
 * javascript: links, internal links pointed at their final URL, lazy images, empty alts filled
 * with the page topic (the page's single H1 stays in the hero).
 */
import { WP_BOILERPLATE } from './cleanText'
import { hrefFor } from './site'

export function prepareProse(html: string, pageH1: string) {
  const alt = pageH1.replace(/"/g, '&quot;')
  return html
    .replace(WP_BOILERPLATE, ' ')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/\shref="(\/[^"]*)"/g, (_, href: string) => ` href="${hrefFor(href)}"`)
    .replace(/<img\b([^>]*?)\salt=(["'])\s*\2/gi, `<img$1 alt="${alt}"`)
    .replace(/<img\b(?![^>]*\balt=)/gi, `<img alt="${alt}"`)
    .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy"')
}

export function wordCount(html: string | undefined) {
  if (!html) return 0
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').split(/\s+/).filter(Boolean).length
}

/** Pages show the imported text when it has at least this many words (else the older sections). */
export const PROSE_MIN_WORDS = 50
