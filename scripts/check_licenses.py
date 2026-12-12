# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from pathlib import Path
import tomllib

project = tomllib.loads((Path(__file__).parents[1] / "pyproject.toml").read_text(encoding="utf-8"))
assert not project["project"].get("dependencies", []), "Core runtime dependencies must remain empty."
print("Core dependency licence check passed (no runtime dependencies declared).")
