# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Portable and per-user application data locations."""
from __future__ import annotations
import os
import sys
from pathlib import Path


def user_data_dir() -> Path:
    override = os.environ.get("KRB_PATRO_HOME")
    if override:
        return Path(override).expanduser()
    executable_dir = Path(sys.executable).resolve().parent
    if (executable_dir / "portable.flag").exists():
        return executable_dir / "user-data"
    if sys.platform == "win32":
        base = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData/Local"))
    elif sys.platform == "darwin":
        base = Path.home() / "Library/Application Support"
    else:
        base = Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local/share"))
    return base / "KRB-Nepali-Patro"
