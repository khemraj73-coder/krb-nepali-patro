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
assert "LicenseFile=" in installer and "legal\\*" in installer
release_workflow = (root / ".github/workflows/release.yml").read_text(encoding="utf-8")
assert "workflow_dispatch:" in release_workflow
assert "os: [windows-latest, macos-latest, ubuntu-latest]" in release_workflow
assert "Prepare legal and provenance notices" in release_workflow
assert '- name: Install build dependencies\n        run: |\n          python -m pip install -e ".[desktop,tray,export,packaging]"\n          python -m pip install "pip-licenses>=5.5.1,<6"' in release_workflow
assert "pip-licenses --ignore-packages krb-nepali-patro --format=json --with-license-file --with-notice-file" in release_workflow
assert r"\${{" not in release_workflow
assert (root / "portable.bat").is_file()
manifest = json.loads((root / "src/krb_nepali_patro/web/manifest.webmanifest").read_text(encoding="utf-8"))
assert manifest["display"] == "standalone"
data_rights = (root / "DATA_LICENSE").read_text(encoding="utf-8")
assert "No new blanket licence" in data_rights
assert "earlier revision" in data_rights and "irrevocable" in data_rights
for required in ("docs/DATA_RIGHTS.md", "docs/LEGAL_AND_COMPLIANCE.md", "THIRD_PARTY_NOTICES.md"):
    assert (root / required).is_file(), f"Missing legal review document: {required}"
print("Static release configuration and legal-notice checks passed; platform/legal review remains manual.")
