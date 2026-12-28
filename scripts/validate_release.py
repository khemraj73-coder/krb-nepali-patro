# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Static checks for the simplified, source-first distribution model."""
import json
import tomllib
from pathlib import Path

root = Path(__file__).parents[1]
project = tomllib.loads((root / "pyproject.toml").read_text(encoding="utf-8"))["project"]
assert project["requires-python"] == ">=3.12"
assert project["license"] == "MIT"
assert project.get("dependencies", []) == []
extras = project.get("optional-dependencies", {})
assert set(extras) <= {"dev", "desktop", "export"}
assert "pystray" not in str(extras) and "pywin32" not in str(extras)
assert "pyinstaller" not in str(extras)
assert (root / "src/krb_nepali_patro/data/NOTICE").is_file()
assert "MIT License" in (root / "DATA_LICENSE").read_text(encoding="utf-8")
assert "01fab18d3ee7cfb62149816420a970d63327fc3b" in (root / "docs/DATA_SOURCES.md").read_text(encoding="utf-8")
assert not (root / "src/krb_nepali_patro/data/holidays").exists()
assert not (root / "src/krb_nepali_patro/data/festivals.json").exists()
assert not (root / ".github/workflows/release.yml").exists()
# 2026-12-28 decision: installable apps are built only in CI (build-apps.yml) from the web app; no PyInstaller.
build = root / ".github/workflows/build-apps.yml"
if build.exists():
    text = build.read_text(encoding="utf-8")
    assert "prepare_release_notices.py" in text, "App builds must ship licence notices"
    assert "pystray" not in text and "pywin32" not in text and "pyinstaller" not in text.lower()
assert not (root / "KRB_Nepali_Patro.spec").exists()
assert (root / "src/krb_nepali_patro/web/manifest.webmanifest").is_file()
manifest = json.loads((root / "src/krb_nepali_patro/web/manifest.webmanifest").read_text(encoding="utf-8"))
assert manifest["display"] == "standalone"
for path in ("docs/DATA_RIGHTS.md", "docs/DATA_SOURCES.md", "docs/LEGAL_AND_COMPLIANCE.md", "THIRD_PARTY_NOTICES.md"):
    assert (root / path).is_file(), f"Missing provenance/licence document: {path}"
print("Source-first release configuration and MIT data notice checks passed.")
