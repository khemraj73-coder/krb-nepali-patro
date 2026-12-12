# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
$ErrorActionPreference = "Stop"
py -3.12 -m pip install -e ".[desktop,packaging]"
py -3.12 -m PyInstaller --clean --noconfirm KRB_Nepali_Patro.spec
Copy-Item portable.bat dist\\portable.bat\nif (Get-Command iscc -ErrorAction SilentlyContinue) {
  iscc installer/KRB_Nepali_Patro.iss
} else {
  Write-Host "Inno Setup not found; executable built, installer skipped."
}
