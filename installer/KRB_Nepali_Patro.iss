; SPDX-License-Identifier: MIT
#define AppName "KRB NEPALI-PATRO"
#define AppVersion "0.2.0"
#define AppPublisher "Khemraj Bhattarai"
[Setup]
AppId={{D2C12D0D-88A1-4B0D-9A8D-7D4B3E1A2083}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={localappdata}\\Programs\\KRB Nepali Patro
DefaultGroupName={#AppName}
OutputDir=..\\dist\\installer
OutputBaseFilename=KRB_Nepali_Patro_Setup_{#AppVersion}
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=lowest
UninstallDisplayIcon={app}\\KRB_Nepali_Patro.exe
LicenseFile=..\\LICENSE
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
[Files]
Source: "..\\dist\\KRB_Nepali_Patro.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\\dist\\legal\\*"; DestDir: "{app}\\legal"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{group}\\KRB NEPALI-PATRO"; Filename: "{app}\\KRB_Nepali_Patro.exe"
Name: "{autodesktop}\\KRB NEPALI-PATRO"; Filename: "{app}\\KRB_Nepali_Patro.exe"; Tasks: desktopicon
[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional icons:"
[Run]
Filename: "{app}\\KRB_Nepali_Patro.exe"; Description: "Launch KRB NEPALI-PATRO"; Flags: postinstall nowait skipifsilent
