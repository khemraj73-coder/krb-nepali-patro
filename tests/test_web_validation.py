# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import subprocess
import sys
from pathlib import Path


def test_pwa_structure_and_shared_data_parity():
    root = Path(__file__).parents[1]
    subprocess.run([sys.executable, "scripts/validate_web.py"], cwd=root, check=True)
