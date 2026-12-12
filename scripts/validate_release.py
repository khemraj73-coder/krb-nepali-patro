# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Static release readiness checks; does not replace clean-VM/manual validation."""
import json
import tomllib
from pathlib import Path

root = Path(__file__).parents[1]
project = tomllib.loads((root / "pyproject.toml").read_text(encoding="utf-8"))
assert project["project"]["requires-python"] == ">=3.12"
assert project["project"]["version"]
assert not project["project"].get("dependencies")
spec = (root / "KRB_Nepali_Patro.spec").read_text(encoding="utf-8")
assert "collect_data_files" in spec and "KRB_Nepali_Patro" in spec
installer = (root / "installer/KRB_Nepali_Patro.iss").read_text(encoding="utf-8")
assert "[Setup]" in installer and "[UninstallDelete]" not in installer
assert "legal\\*" in installer or "legal/*" in installer
assert (root / "portable.bat").is_file()
manifest = json.loads((root / "src/krb_nepali_patro/web/manifest.webmanifest").read_text(encoding="utf-8"))
assert manifest["display"] == "standalone"
data_rights = (root / "DATA_LICENSE").read_text(encoding="utf-8")
assert "No blanket licence" in data_rights
assert "CC0" not in data_rights.split("No blanket licence", 1)[0]
for required in ("docs/DATA_RIGHTS.md", "docs/LEGAL_AND_COMPLIANCE.md", "THIRD_PARTY_NOTICES.md"):
    assert (root / required).is_file(), f"Missing legal review document: {required}"
print("Static release configuration and legal-notice checks passed; platform/legal review remains manual.")
