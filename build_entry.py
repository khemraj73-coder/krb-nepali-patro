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


def main():
    command = sys.argv[1] if len(sys.argv) > 1 else "desktop"
    if command == "tray":
        from krb_nepali_patro.ui.tray import launch_tray
        launch_tray()
    elif command == "widget":
        from krb_nepali_patro.ui.widget import launch_widget
        launch_widget()
    else:
        from krb_nepali_patro.ui import launch
        launch()


if __name__ == "__main__":
    main()
