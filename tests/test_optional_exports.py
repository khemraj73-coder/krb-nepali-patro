# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from pathlib import Path

import pytest

from krb_nepali_patro.core.export import export_month_pdf, export_month_png


def test_optional_pdf_and_png_exports_create_valid_files(tmp_path: Path):
    pytest.importorskip("reportlab")
    pytest.importorskip("PIL")
    from PIL import Image

    pdf = tmp_path / "month.pdf"
    png = tmp_path / "month.png"
    export_month_pdf(2083, 1, str(pdf))
    export_month_png(2083, 1, str(png))
    assert pdf.read_bytes().startswith(b"%PDF-")
    with Image.open(png) as image:
        assert image.format == "PNG"
        assert image.width == 900
        assert image.height > 500
