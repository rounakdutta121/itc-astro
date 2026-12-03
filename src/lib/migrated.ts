/**
 * Content rules for the MigratedPage template (pages scraped or imported from the old
 * WordPress site). Pure functions: the template (components/MigratedPage.astro) only renders
 * what these return. Same rules as the React MigratedPage.
 */
import { stripBoilerplate } from './cleanText'
import { pageIndex, pages, resolveHref, withSlash } from './site'
import type { ContentTable, ImageRef, PagePack, RelatedLink, Section } from './pages'

export function plainText(s: string) {
  return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

/** Text with <a href="…">…</a> links split into parts, so the template can render real links. */
export type TextPart = { text: string } | { href: string; label: string }

const ANCHOR_SPLIT = /(<a\s+href="[^"]*">[^<]*<\/a>)/gi
const ANCHOR_MATCH = /^<a\s+href="([^"]*)">([^<]*)<\/a>$/i

export function linkedParts(text: string): TextPart[] {
  if (!text.includes('<a ')) return [{ text }]
  const out: TextPart[] = []
  for (const part of text.split(ANCHOR_SPLIT)) {
    if (!part) continue
    const m = part.match(ANCHOR_MATCH)
    out.push(m ? { href: m[1], label: m[2] } : { text: part })
  }
  return out
}

function unglue(text: string) {
  return text
    .replace(/\.([A-Z])/g, '. $1')
    .replace(/\.(\d+[).])/g, '. $1')
    .replace(/:(\d+[).])/g, ': $1')
}

function splitReadable(paragraphs: string[]): string[] {
  const out: string[] = []
  for (const raw of paragraphs) {
    let text = raw.trim()
    if (!text) continue
    text = unglue(text)
    if (plainText(text).length < 280 || text.includes('<a ')) {
      out.push(text)
      continue
    }
    const parts = text.split(/(?<=\.)\s+(?=[A-Z0-9“"(])/)
    if (parts.length < 2) {
      out.push(text)
      continue
    }
    let buf = ''
    for (const part of parts) {
      const next = buf ? `${buf} ${part}` : part
      if (plainText(next).length > 240 && buf) {
        out.push(buf.trim())
        buf = part
      } else {
        buf = next
      }
    }
    if (buf.trim()) out.push(buf.trim())
  }
  return out.length ? out : paragraphs
}

function cleanBullets(bullets: string[] | undefined): string[] {
  if (!bullets?.length) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of bullets) {
    const text = plainText(raw)
    if (text.length < 4) continue
    const key = text.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(raw)
  }
  return out
}

function cleanParagraphs(paragraphs: string[] | undefined): string[] {
  if (!paragraphs?.length) return []
  const out: string[] = []
  for (const raw of paragraphs) {
    const text = plainText(raw).trim()
    if (!text) continue
    if (text.length < 40 && !/[.!?]$/.test(text) && !text.includes('<a ')) continue
    out.push(unglue(raw.trim()))
  }
  return out.length ? out : paragraphs.map((p) => unglue(p.trim())).filter(Boolean)
}

/** Tables with at least one data row (header-only tables are turned into text by clean-content). */
export function realTables(tables?: ContentTable[]): ContentTable[] {
  return (tables || []).filter((t) => (t.rows?.length || 0) > 0)
}

/** Alt text the scraper copied from the old logo, or none at all. */
function isJunkAlt(alt: string | undefined) {
  const a = (alt || '').trim()
  return (
    !a ||
    /^electrical safety testing laborator(y|ies)$/i.test(a) ||
    /^itc india$/i.test(a) ||
    /\.(jpe?g|png|webp|gif)$/i.test(a) ||
    /^(img|image|dsc|photo)[-_ ]?\d+/i.test(a)
  )
}

const GENERIC_HEADINGS = /^(overview|introduction|conclusion|details|more|faq)$/i

/**
 * Keeps a real alt from the old site. Otherwise describes the image by the section it sits
 * in and the page topic (never the logo text). captioned=false hides the figcaption,
 * so the fallback is not shown as visible text.
 */
function altFor(alt: string | undefined, heading: string, pageH1: string) {
  if (!isJunkAlt(alt)) return { alt: alt!.trim(), captioned: true }
  const h = heading.trim()
  const text = h && !GENERIC_HEADINGS.test(h) && h !== pageH1 ? `${pageH1}: ${h}` : pageH1
  return { alt: text, captioned: false }
}

function isFaqSection(sec: Section) {
  const h = sec.heading.trim()
  if (!/\?\s*$/.test(h)) return false
  if ((sec.tables?.length || 0) > 0 || (sec.images?.length || 0) > 0) return false
  if ((sec.bullets?.length || 0) > 4) return false
  const body = plainText((sec.paragraphs || []).join(' '))
  return sec.paragraphs.length <= 2 && body.length > 0 && body.length < 420
}

function isConclusion(heading: string) {
  return /conclu/i.test(heading)
}

/** True for AI / pack art — never shown in article content. */
function isGeneratedArt(src: string) {
  return (
    /\/images\/page-sections\//.test(src) ||
    /\/images\/migrated-sections\//.test(src) ||
    /\/images\/page-heroes\//.test(src) ||
    /\/images\/migrated-heroes\//.test(src)
  )
}

export type Figure = ImageRef & { captioned?: boolean }

/** Content images only — live-site scrapes. Heroes stay on the banner. */
function collectScrapedImages(pack: PagePack, sections: Section[], pageH1: string): Figure[] {
  const seen = new Set<string>()
  const out: Figure[] = []
  const add = (im: Figure) => {
    if (!im.src || seen.has(im.src) || isGeneratedArt(im.src)) return
    seen.add(im.src)
    out.push(im)
  }
  for (const sec of sections) for (const im of sec.images || []) add(im)
  for (const im of [...(pack.scrapedImages || []), ...(pack.images || [])]) {
    add({ src: im.src, ...altFor(im.alt, '', pageH1) })
  }
  return out
}

function scrapedOnly(images: Figure[] | undefined): Figure[] {
  return (images || []).filter((im) => im.src && !isGeneratedArt(im.src))
}

function stripAll(items: string[] | undefined) {
  return (items || []).map(stripBoilerplate).filter(Boolean)
}

function normalizeSections(sections: Section[], pageH1: string): Section[] {
  return (sections || []).map((sec) => ({
    ...sec,
    paragraphs: splitReadable(cleanParagraphs(stripAll(sec.paragraphs))),
    bullets: cleanBullets(stripAll(sec.bullets)),
    tables: (sec.tables || []).map((t) => ({
      headers: (t.headers || []).map(stripBoilerplate),
      rows: (t.rows || []).map((r) => r.map(stripBoilerplate)),
    })),
    images: (sec.images || []).map(
      (im): Figure => ({ src: im.src, ...altFor(im.alt, sec.heading, pageH1) }),
    ),
  }))
}

/** Related links first (labels from the target page's H1), then other article pages. */
function buildSidebarLinks(pack: PagePack, currentPath: string): RelatedLink[] {
  const seen = new Set<string>()
  const out: RelatedLink[] = []
  const push = (href: string, label?: string) => {
    const r = resolveHref(href)
    if (r.type !== 'route') return
    const path = withSlash(r.to.replace(/[?#].*$/, ''))
    const entry = pageIndex.get(path)
    if (!entry || entry.kind !== 'article' || entry.noindex) return
    if (path === currentPath || seen.has(path)) return
    seen.add(path)
    out.push({ href: path, label: entry.h1 || label?.replace(/^["“]|["”]$/g, '').trim() || '' })
  }

  for (const item of pack.relatedLinks || []) push(item.href, item.label)
  for (const p of pages) {
    if (out.length >= 14) break
    push(p.path)
  }
  return out.slice(0, 14)
}

export type StoryBlock = { sec: Section; index: number; images: Figure[] }

/** Everything the MigratedPage template shows for a page without imported text. */
export function articleModel(pack: PagePack) {
  const heading = pack.h1
  const sections = normalizeSections(pack.sections || [], heading)
  const allImages = collectScrapedImages(pack, sections, heading)
  const storySections = sections.filter((s) => !isFaqSection(s) && !isConclusion(s.heading))
  const faqSections = sections.filter(isFaqSection)
  const conclusion = sections.find((s) => isConclusion(s.heading)) || null

  const ownedSrc = new Set<string>()
  for (const sec of [...storySections, ...(conclusion ? [conclusion] : [])]) {
    for (const im of scrapedOnly(sec.images)) ownedSrc.add(im.src)
  }
  const extras = allImages.filter((im) => !ownedSrc.has(im.src)).slice(0, 8)
  const assigned: Figure[][] = storySections.map(() => [])
  extras.forEach((im, i) => {
    if (!storySections.length) return
    assigned[i % storySections.length].push(im)
  })

  const story: StoryBlock[] = storySections.map((sec, si) => ({
    sec,
    index: si + 1,
    images: [...scrapedOnly(sec.images).slice(0, 2), ...(assigned[si] || [])].slice(0, 3),
  }))

  return {
    story,
    orphanImages: storySections.length ? [] : allImages.slice(0, 8),
    conclusion: conclusion
      ? { sec: conclusion, index: storySections.length + 1, images: scrapedOnly(conclusion.images) }
      : null,
    faqSections,
    mediaCount: Math.min(allImages.length, 8),
    moduleCount: storySections.length,
    sidebar: buildSidebarLinks(pack, pack.path),
  }
}

/** Intro line: the SEO sheet's meta description (not the old WordPress description). */
export function ledeFor(pack: PagePack) {
  const source = pack.metaDescription || pack.description || ''
  return source ? stripBoilerplate(plainText(source)) : ''
}
