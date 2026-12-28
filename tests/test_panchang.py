# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Run the JavaScript tithi/festival computation against publicly reported festival dates."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).parents[1]
NODE = shutil.which("node")


def _run():
    out = subprocess.run([NODE, str(ROOT / "tests/js/panchang_check.mjs"), "--json"], check=True, capture_output=True, text=True, timeout=120)
    return json.loads(out.stdout)


@pytest.mark.skipif(NODE is None, reason="Node.js is not installed")
def test_computed_festival_dates_match_reported_dates():
    result = _run()
    failures = [r for r in result["results"] if not r["pass"]]
    assert not failures, failures
    assert result["total"] >= 40


@pytest.mark.skipif(NODE is None, reason="Node.js is not installed")
def test_adhik_months_detected():
    result = _run()
    assert all(check["pass"] for check in result["adhikChecks"]), result["adhik"]


@pytest.mark.skipif(NODE is None, reason="Node.js is not installed")
def test_sankranti_mostly_matches_bundled_month_starts():
    result = _run()["sankranti"]
    assert result["withinOneDay"] / result["total"] >= 0.8


@pytest.mark.skipif(NODE is None, reason="Node.js is not installed")
def test_full_panchang_is_self_consistent():
    result = _run()["fullPanchang"]
    assert result["days"] >= 3650
    assert result["errorCount"] == 0, result["errors"]


def test_no_festival_dataset_is_bundled():
    web = ROOT / "src/krb_nepali_patro/web"
    assert not any(p.suffix == ".json" and p.name != "bs_calendar.json" for p in (web / "data").iterdir())
    assert "RULES" in (web / "js/panchang.js").read_text(encoding="utf-8")
