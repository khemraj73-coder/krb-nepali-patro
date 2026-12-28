"""Nepal's weekly holidays are Saturday and Sunday; both are drawn in red (0.6.1)."""

import re
from pathlib import Path

WEB = Path(__file__).resolve().parents[1] / "src" / "krb_nepali_patro" / "web"


def test_weekend_helper_marks_saturday_and_sunday():
    parva = (WEB / "js" / "parva.js").read_text(encoding="utf-8")
    assert "export const isWeekendDow = (dow) => dow === 0 || dow === 6;" in parva


def test_web_ui_uses_weekend_helper_everywhere():
    app = (WEB / "app.js").read_text(encoding="utf-8")
    share = (WEB / "js" / "share.js").read_text(encoding="utf-8")
    for source in (app, share):
        # No Saturday-only weekend checks remain (header, grid, year view, working days, print, share card).
        assert not re.search(r"(dow|idx % 7|% 7\)) [!=]== 6|i === 6 \? \"(sat|weekend)", source)
    assert app.count("isWeekendDow(") >= 5
    assert share.count("isWeekendDow(") >= 3


def test_print_header_weekend_style():
    css = (WEB / "styles.css").read_text(encoding="utf-8")
    assert ".print-month th.sat" in css
