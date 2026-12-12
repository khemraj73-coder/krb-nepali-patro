# -*- mode: python ; coding: utf-8 -*-
# SPDX-License-Identifier: MIT
import sys
from PyInstaller.utils.hooks import collect_data_files

datas = collect_data_files("krb_nepali_patro")
hiddenimports = ["customtkinter", "darkdetect", "plyer"]
if sys.platform == "win32":
    hiddenimports += ["pystray._win32", "plyer.platforms.win.notification"]
elif sys.platform == "darwin":
    hiddenimports += ["pystray._darwin", "plyer.platforms.macosx.notification"]
else:
    hiddenimports += ["pystray._xorg", "plyer.platforms.linux.notification"]

a = Analysis(
    ["build_entry.py"], pathex=["src"], binaries=[], datas=datas,
    hiddenimports=hiddenimports, hookspath=[], hooksconfig={},
    runtime_hooks=[], excludes=["pytest", "ruff"], noarchive=False,
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz, a.scripts, a.binaries, a.datas, [],
    name="KRB_Nepali_Patro", debug=False, bootloader_ignore_signals=False,
    strip=False, upx=True, upx_exclude=[], runtime_tmpdir=None,
    console=False, disable_windowed_traceback=False,
)
