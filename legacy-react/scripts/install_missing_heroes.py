from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = Path(r"C:\Users\Admin\.cursor\projects\d-itcindia\assets")
DEST = ROOT / "public" / "images" / "page-heroes"
PACK_DIR = ROOT / "public" / "data" / "migrated"

PAIRS = [
    (
        "iec-60601-2-192020-medical-electrical-equipment-particular-requirements-for-the-basic-safety-and-essential-performance-of-infant-incubators.jpg",
        "iec-60601-2-192020-medical-electrical-equipment-particular-requirements-for-the-basic-safety-and-essential-performance-of-infant-incubators",
    ),
    (
        "iec-60601-2-34-medical-electrical-equipment-particular-requirements-for-the-basic-safety-and-essential-performance-of-invasive-blood-pressure-monitoring-equipment.jpg",
        "iec-60601-2-34-medical-electrical-equipment-particular-requirements-for-the-basic-safety-and-essential-performance-of-invasive-blood-pressure-monitoring-equipment",
    ),
    (
        "iec-60601-2-212020-medical-electrical-equipment-particular-requirements-for-the-basic-safety-and-essential-performance-of-infant-radiant-warmers.jpg",
        "iec-e2-80-8260601-2-212020-medical-electrical-equipment-particular-requirements-for-the-basic-safety-and-essential-perfo",
    ),
    (
        "iso-80601-2-612017-particular-requirements-for-basic-safety-and-essential-performance-of-pulse-oximeter-equipments.jpg",
        "iso-80601-2-612017-particular-requirements-for-basic-safety-and-essential-performance-of-pulse-oximeter-equipments",
    ),
    (
        "mobile-phone-handsets-part-3-indian-language-support-for-mobile-phone-handsets-specific-requirements-is-16333-part-3.jpg",
        "mobile-phone-handsets-part-3-indian-language-support-for-mobile-phone-handsets-specific-requirements-is-16333-part-3",
    ),
    (
        "unlock-the-true-potential-of-your-photometric-measurements-mastering-calibration-in-integrating-sphere-testing.jpg",
        "unlock-the-true-potential-of-your-photometric-measurements-mastering-calibration-in-integrating-sphere-testing",
    ),
    (
        "welcome-to-itc-india-welcome-to-get-your-pcb-in-an-emc-proof-way-course.jpg",
        "welcome-to-itc-india-welcome-to-get-your-pcb-in-an-emc-proof-way-course",
    ),
]


def save_pair(src: Path, slug: str) -> None:
    im = Image.open(src).convert("RGB")
    landscape = DEST / f"{slug}.webp"
    portrait = DEST / f"{slug}-portrait.webp"
    im.save(landscape, "WEBP", quality=82, method=6)
    w, h = im.size
    target = 9 / 16
    cur = w / h
    if cur > target:
        nw = int(h * target)
        left = (w - nw) // 2
        crop = im.crop((left, 0, left + nw, h))
    else:
        nh = int(w / target)
        top = (h - nh) // 2
        crop = im.crop((0, top, w, top + nh))
    crop.save(portrait, "WEBP", quality=82, method=6)

    pack = PACK_DIR / f"{slug}.json"
    if not pack.exists():
        print("NO PACK", slug)
        return
    data = json.loads(pack.read_text(encoding="utf-8"))
    data["hero"] = f"/images/page-heroes/{slug}.webp"
    data["heroPortrait"] = f"/images/page-heroes/{slug}-portrait.webp"
    pack.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("OK", slug)


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    for src_name, slug in PAIRS:
        src = ASSETS / src_name
        if not src.exists():
            alts = list(ASSETS.glob(Path(src_name).stem + ".*"))
            if not alts:
                print("MISSING", src_name)
                continue
            src = alts[0]
        save_pair(src, slug)


if __name__ == "__main__":
    main()
