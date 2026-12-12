@echo off
py -3.12 -m pip install pyinstaller
py -3.12 -m PyInstaller --noconfirm --onefile --name KRB_Nepali_Patro --paths src build_entry.py
pause
