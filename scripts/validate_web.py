# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Validate the offline PWA and its single canonical MIT-attributed data file."""
import json
import subprocess
import sys
from pathlib import Path

root = Path(__file__).parents[1] / "src/krb_nepali_patro"
web = root / "web"
required = ["index.html", "app.js", "styles.css", "sw.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "favicon.ico"]
missing = [name for name in required if not (web / name).is_file()]
if missing:
    raise SystemExit(f"PWA files missing: {missing}")
canonical = root / "data/bs_calendar.json"
mirrored = web / "data/bs_calendar.json"
if canonical.read_bytes() != mirrored.read_bytes():
    raise SystemExit("PWA calendar data mirror differs from canonical source.")
manifest = json.loads((web / "manifest.webmanifest").read_text(encoding="utf-8"))
for key in ("name", "short_name", "start_url", "display", "icons"):
    if key not in manifest:
        raise SystemExit(f"PWA manifest missing {key}")
if not any(icon.get("src") == "icon-192.png" and "192x192" in icon.get("sizes", "") for icon in manifest["icons"]):
    raise SystemExit("PWA manifest must declare a 192px icon.")
if not any(icon.get("src") == "icon-512.png" and "512x512" in icon.get("sizes", "") for icon in manifest["icons"]):
    raise SystemExit("PWA manifest must declare a 512px icon.")
if not any(icon.get("purpose") == "maskable" for icon in manifest["icons"]):
    raise SystemExit("PWA manifest must declare a maskable icon.")
script = (web / "sw.js").read_text(encoding="utf-8")
for resource in ("index.html", "app.js", "styles.css", "data/bs_calendar.json"):
    if resource not in script:
        raise SystemExit(f"Service worker does not precache {resource}")
modules = sorted(p.name for p in (web / "js").glob("*.js"))
missing_modules = [name for name in modules if f"./js/{name}" not in script]
if missing_modules:
    raise SystemExit(f"Service worker does not precache modules: {missing_modules}")
for icon in ("icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon.ico"):
    if not (web / icon).is_file() or icon not in script:
        raise SystemExit(f"PWA icon missing or not precached: {icon}")
subprocess.run([sys.executable, str(Path(__file__).with_name("sync_web_meta.py")), "--check"], check=True)
if "holidays" in script or (web / "data/holidays").exists():
    raise SystemExit("PWA must not bundle the removed holiday dataset.")
print("PWA structure, manifest, service worker and MIT calendar data parity passed.")
