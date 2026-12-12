# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Validate offline PWA structure and byte-identical shared JSON data."""
import json
from pathlib import Path

root = Path(__file__).parents[1] / "src/krb_nepali_patro"
web = root / "web"
required = ["index.html", "app.js", "styles.css", "sw.js", "manifest.webmanifest", "icon.svg"]
missing = [name for name in required if not (web / name).is_file()]
if missing:
    raise SystemExit(f"PWA files missing: {missing}")
for relative in ("data/bs_calendar.json", "data/holidays/2083.json"):
    canonical = root / "data" / relative.removeprefix("data/")
    mirrored = web / relative
    if canonical.read_bytes() != mirrored.read_bytes():
        raise SystemExit(f"PWA data mirror differs from canonical source: {relative}")
manifest = json.loads((web / "manifest.webmanifest").read_text(encoding="utf-8"))
for key in ("name", "short_name", "start_url", "display", "icons"):
    if key not in manifest:
        raise SystemExit(f"PWA manifest missing {key}")
if not any(icon.get("src") == "icon.svg" and "192x192" in icon.get("sizes", "") for icon in manifest["icons"]):
    raise SystemExit("PWA manifest must declare a 192px icon.")
if not any(icon.get("src") == "icon.svg" and "512x512" in icon.get("sizes", "") for icon in manifest["icons"]):
    raise SystemExit("PWA manifest must declare a 512px icon.")
script = (web / "sw.js").read_text(encoding="utf-8")
for resource in ("index.html", "app.js", "styles.css", "data/bs_calendar.json", "data/holidays/2083.json"):
    if resource not in script:
        raise SystemExit(f"Service worker does not precache {resource}")
print("PWA structure, manifest, service worker and canonical data parity passed.")
