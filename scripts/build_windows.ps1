# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
$ErrorActionPreference = "Stop"
py -3.12 -m pip install -e ".[desktop,tray,export,packaging]"
py -3.12 -m pip install "pywin32>=306"
py -3.12 -m PyInstaller --clean --noconfirm KRB_Nepali_Patro.spec
Copy-Item portable.bat dist\portable.bat
pip-licenses --format=json --output-file=dist/third-party-licenses.json
if (Get-Command iscc -ErrorAction SilentlyContinue) {
  iscc installer/KRB_Nepali_Patro.iss
} else {
  Write-Host "Inno Setup not found; executable built, installer skipped."
}
