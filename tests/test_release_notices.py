# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import subprocess
import sys
from pathlib import Path


def test_release_notices_are_collected():
    root = Path(__file__).parents[1]
    subprocess.run([sys.executable, "scripts/prepare_release_notices.py"], cwd=root, check=True)
    legal = root / "dist" / "legal"
    for name in (
        "LICENSE",
        "DATA_LICENSE",
        "NOTICE",
        "THIRD_PARTY_NOTICES.md",
        "DATA_RIGHTS.md",
        "DATA_SOURCES.md",
        "LEGAL_AND_COMPLIANCE.md",
        "PRIVACY_MODEL.md",
        "README.txt",
    ):
        assert (legal / name).is_file()
    assert "calendar data is attributed under the mit licence" in (
        legal / "README.txt"
    ).read_text(encoding="utf-8").lower()
    assert "MIT License" in (legal / "NOTICE").read_text(encoding="utf-8")
