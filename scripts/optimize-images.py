#!/usr/bin/env python3
"""Create fast-loading WebP copies of site photos.

Usage: python3 scripts/optimize-images.py [--rebuild [text]]
Writes images/opt/<name>-640.webp and <name>-1280.webp for every photo in the
source folders, and <name>-2000.webp for large area photos and for the first
photo of each restaurant and hotel, which is shown across a whole screen.
Existing outputs are skipped, so it is safe to run after adding new photos (the
daily content workflow runs it before committing).

Photos are saved at a quality that stays clean on sharp screens. Only a very busy
photo is saved a little lower to fit BUDGET, never below the last QUALITIES value:
an earlier, tighter budget went down to 50 and made food and pool photos blotchy.
--rebuild makes the copies again, for all photos or those with text in the name.
"""
import io, pathlib, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = ["images/editorial", "images/photos", "images/uploads", "images/content"]
OUT = ROOT / "images/opt"
WIDTHS = (640, 1280, 2000)
BUDGET = {640: 110 * 1024, 1280: 300 * 1024, 2000: 560 * 1024}
QUALITIES = {640: (82, 77, 72), 1280: (82, 77, 72), 2000: (78, 70, 62)}
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}

def encode(im, w):
    copy = im.copy()
    if copy.width > w or copy.height > w * 1.25:
        copy.thumbnail((w, int(w * 1.25)), Image.LANCZOS)  # tall photos: cap height too
    data = b""
    for q in QUALITIES[w]:
        buf = io.BytesIO()
        copy.save(buf, "WEBP", quality=q, method=5)
        data = buf.getvalue()
        if len(data) <= BUDGET[w]:
            break
    return data

def lead_photos():
    """First photo of each restaurant and hotel: it fills the top of the place's page."""
    out = set()
    for kind in ("restaurants", "hotels"):
        for page in (ROOT / "content" / kind).glob("*.md"):
            m = re.search(r"^photos_official:\s*\n\s+- src: *[\"']?(/images/[^\"'\s]+)", page.read_text(encoding="utf8"), re.M)
            if m:
                out.add(ROOT / m.group(1).lstrip("/"))
    return out

def build(job):
    src, targets = job
    try:
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    except Exception as exc:  # unsupported format, e.g. AVIF without plugin
        print(f"skip {src.relative_to(ROOT)}: {exc}", file=sys.stderr)
        return 0
    made = 0
    for w, target in targets:
        if w == 2000 and im.width < 1400:
            continue
        target.write_bytes(encode(im, w))
        made += 1
    return made

def main():
    rebuild = "--rebuild" in sys.argv
    only = next((a for a in sys.argv[1:] if not a.startswith("--")), "")
    OUT.mkdir(parents=True, exist_ok=True)
    lead, jobs = lead_photos(), []
    for folder in SOURCES:
        base = ROOT / folder
        if not base.exists():
            continue
        for src in sorted(base.rglob("*")):
            if src.suffix.lower() not in EXTS:
                continue
            wide = src in lead or folder == "images/editorial"
            targets = [(w, OUT / f"{src.stem}-{w}.webp") for w in WIDTHS if w != 2000 or wide]
            again = rebuild and only in src.stem
            targets = [(w, t) for w, t in targets if again or not t.exists()]
            if targets:
                jobs.append((src, targets))
    with ProcessPoolExecutor() as pool:
        made = sum(pool.map(build, jobs, chunksize=4))
    print(f"optimized images written: {made}")

if __name__ == "__main__":
    main()
