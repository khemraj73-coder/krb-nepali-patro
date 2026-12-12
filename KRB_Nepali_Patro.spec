# -*- mode: python ; coding: utf-8 -*-
# SPDX-License-Identifier: MIT
from PyInstaller.utils.hooks import collect_data_files, collect_submodules

datas = collect_data_files("krb_nepali_patro")
a = Analysis(
    ["build_entry.py"], pathex=["src"], binaries=[], datas=datas,
    hiddenimports=["customtkinter", "darkdetect"] + collect_submodules("pystray") + collect_submodules("plyer"), hookspath=[], hooksconfig={},
    runtime_hooks=[], excludes=["pytest", "ruff"], noarchive=False,
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz, a.scripts, a.binaries, a.datas, [],
    name="KRB_Nepali_Patro", debug=False, bootloader_ignore_signals=False,
    strip=False, upx=True, upx_exclude=[], runtime_tmpdir=None,
    console=False, disable_windowed_traceback=False,
)
