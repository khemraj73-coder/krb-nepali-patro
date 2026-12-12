# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""GUI entry point for the branded frozen desktop executable."""
import sys

if sys.platform == "win32":
    try:
        import ctypes
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("Khemraj.KRBNepaliPatro")
    except (AttributeError, OSError):
        pass

from krb_nepali_patro.ui import launch

if __name__ == "__main__":
    launch()
