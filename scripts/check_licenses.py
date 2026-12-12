# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Keep the core dependency-free and reject removed high-obligation extras."""
import tomllib
from pathlib import Path

project = tomllib.loads((Path(__file__).parents[1] / "pyproject.toml").read_text(encoding="utf-8"))["project"]
assert project.get("dependencies", []) == [], "Core runtime dependencies must remain empty."
extras = project.get("optional-dependencies", {})
assert not ({"tray", "packaging", "windows-startup"} & extras.keys())
assert "pystray" not in str(extras)
assert "pywin32" not in str(extras)
assert "pyinstaller" not in str(extras)
print("Core is dependency-free; optional features use the simplified dependency set.")
