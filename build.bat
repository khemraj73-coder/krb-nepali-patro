@echo off
py -3.12 -m pip install pyinstaller
py -3.12 -m PyInstaller --noconfirm --onefile --name KRB_Nepali_Patro -m krb_nepali_patro
pause