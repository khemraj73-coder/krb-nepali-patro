# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Optional system-tray launcher; tray is never enabled silently."""
from __future__ import annotations
import subprocess
import sys


def launch_tray() -> None:
    try:
        import pystray
        from PIL import Image, ImageDraw
    except ImportError as exc:
        raise RuntimeError("Tray support requires: pip install 'krb-nepali-patro[tray]'") from exc

    image = Image.new("RGB", (64, 64), "#0f766e")
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((8, 8, 56, 56), radius=9, fill="#ffffff")
    draw.rectangle((15, 22, 49, 48), fill="#0f766e")
    draw.line((15, 29, 49, 29), fill="#ffffff", width=3)

    def launch_mode(mode: str) -> None:
        if getattr(sys, "frozen", False):
            subprocess.Popen([sys.executable, mode])
        else:
            subprocess.Popen([sys.executable, "-m", "krb_nepali_patro", mode])

    def open_calendar(_icon, _item):
        launch_mode("desktop")

    def open_widget(_icon, _item):
        launch_mode("widget")

    menu = pystray.Menu(
        pystray.MenuItem("Open calendar", open_calendar, default=True),
        pystray.MenuItem("Open compact widget", open_widget),
        pystray.MenuItem("Quit tray", lambda icon, _item: icon.stop()),
    )
    pystray.Icon("krb-nepali-patro", image, "KRB NEPALI-PATRO", menu).run()
