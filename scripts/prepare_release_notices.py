# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Collect the project's licence, data-rights and privacy notices beside release binaries."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
DEST = DIST / "legal"
FILES = (
    "LICENSE",
    "DATA_LICENSE",
    "src/krb_nepali_patro/data/NOTICE",
    "THIRD_PARTY_NOTICES.md",
    "docs/DATA_RIGHTS.md",
    "docs/DATA_SOURCES.md",
    "docs/LEGAL_AND_COMPLIANCE.md",
    "docs/PRIVACY_MODEL.md",
)


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    for relative in FILES:
        source = ROOT / relative
        if not source.is_file():
            raise SystemExit(f"Required release notice is missing: {relative}")
        shutil.copyfile(source, DEST / Path(relative).name)
    inventory = DIST / "third-party-licenses.json"
    if inventory.is_file():
        shutil.copyfile(inventory, DEST / inventory.name)
    (DEST / "README.txt").write_text(
        "KRB NEPALI-PATRO release notices. Read LICENSE, DATA_LICENSE, "
        "THIRD_PARTY_NOTICES.md, NOTICE, DATA_RIGHTS.md, DATA_SOURCES.md, "
        "LEGAL_AND_COMPLIANCE.md and PRIVACY_MODEL.md. "
        "When present, third-party-licenses.json contains the build-environment package "
        "inventory with package versions and declared licence metadata from pip-licenses. "
        "Calendar data is attributed under the MIT licence in NOTICE.\n",
        encoding="utf-8",
    )
    print(f"Prepared release notices in {DEST}")


if __name__ == "__main__":
    main()
