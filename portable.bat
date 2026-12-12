@echo off
setlocal
if not exist "%~dp0portable.flag" type nul > "%~dp0portable.flag"
if not exist "%~dp0user-data" mkdir "%~dp0user-data"
start "" "%~dp0KRB_Nepali_Patro.exe"
