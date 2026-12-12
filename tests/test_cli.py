# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import sys

import pytest

from krb_nepali_patro.__main__ import main


def run_cli(monkeypatch, capsys, *args):
    monkeypatch.setattr(sys, "argv", ["krb-patro", *args])
    assert main() == 0
    return capsys.readouterr().out


def test_cli_bs_conversion(monkeypatch, capsys):
    output = run_cli(monkeypatch, capsys, "convert", "--bs", "2083-01-01")
    assert output.strip() == "2026-04-14"


def test_cli_holiday_month(monkeypatch, capsys):
    output = run_cli(monkeypatch, capsys, "holidays", "2083", "1")
    assert "Nepali New Year" in output
    assert "Buddha Jayanti" in output


def test_cli_add_days_and_age(monkeypatch, capsys):
    output = run_cli(
        monkeypatch, capsys, "add-days", "--bs", "2083-01-01", "--days", "17"
    )
    assert output.strip() == "2083-01-18 BS"

    output = run_cli(
        monkeypatch,
        capsys,
        "age",
        "--birth",
        "2083-01-15",
        "--as-of",
        "2083-02-16",
    )
    assert output.strip() == "0 years, 1 months, 1 days"


def test_cli_help_lists_phase_two_commands(monkeypatch, capsys):
    monkeypatch.setattr(sys, "argv", ["krb-patro", "--help"])
    with pytest.raises(SystemExit) as exc:
        main()
    assert exc.value.code == 0
    output = capsys.readouterr().out
    assert "holidays" in output
    assert "add-days" in output
    assert "age" in output
    assert "event-add" in output
    assert "export-pdf" in output
    assert "widget" in output
    assert "web" in output
