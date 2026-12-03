"""
After image rescrape:
- Lock each pack to its unique AI page-hero (no shared heroes)
- Keep only live-site scraped images in images / scrapedImages / section.images
- Leave generatedSections fields unused by the article UI
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACK_DIR = ROOT / "public" / "data" / "migrated"
HERO_DIR = ROOT / "public" / "images" / "page-heroes"

GEN_MARKERS = (
    "/images/page-sections/",
    "/images/migrated-sections/",
    "/images/page-heroes/",
    "/images/migrated-heroes/",
)


def is_generated(src: str) -> bool:
    return any(m in (src or "") for m in GEN_MARKERS)


def filter_imgs(items: list | None) -> list[dict]:
    out = []
    seen = set()
    for im in items or []:
        src = (im or {}).get("src") or ""
        if not src or is_generated(src) or src in seen:
            continue
        seen.add(src)
        out.append({"src": src, "alt": (im or {}).get("alt") or ""})
    return out


def main() -> None:
    packs = sorted(PACK_DIR.glob("*.json"))
    locked = 0
    cleaned = 0
    missing_hero = []

    for fp in packs:
        data = json.loads(fp.read_text(encoding="utf-8"))
        slug = data.get("slug") or fp.stem
        hero = HERO_DIR / f"{slug}.webp"
        portrait = HERO_DIR / f"{slug}-portrait.webp"

        if hero.exists():
            data["hero"] = f"/images/page-heroes/{slug}.webp"
            data["heroPortrait"] = (
                f"/images/page-heroes/{slug}-portrait.webp"
                if portrait.exists()
                else data["hero"]
            )
            locked += 1
        else:
            missing_hero.append(slug)

        before = json.dumps(data.get("scrapedImages") or [])
        scraped = filter_imgs(data.get("scrapedImages") or data.get("images"))
        data["scrapedImages"] = scraped
        data["images"] = scraped

        for sec in data.get("sections") or []:
            sec["images"] = filter_imgs(sec.get("images"))

        if json.dumps(scraped) != before:
            cleaned += 1

        fp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print("locked heroes", locked, "/", len(packs))
    print("packs with scraped list cleaned", cleaned)
    print("missing page-hero files", len(missing_hero))
    if missing_hero[:15]:
        print("sample missing", missing_hero[:15])


if __name__ == "__main__":
    main()
