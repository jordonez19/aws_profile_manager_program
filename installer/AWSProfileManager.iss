; Se compila desde la raíz del repo:  ISCC installer\AWSProfileManager.iss
; Versión opcional por CLI:          ISCC /DMyAppVersion=1.2.3 installer\AWSProfileManager.iss
; Las rutas son relativas a este archivo.
;
; Idiomas: el asistente pregunta el idioma al iniciar (Español / English) y
; preselecciona el del sistema. Spanish.isl viene incluido con Inno Setup 6.
#define MyAppName "AWS Profile Manager"
#ifndef MyAppVersion
  #define MyAppVersion "1.0.0"
#endif
#define MyAppExeName "AWSProfileManager.exe"

[Setup]
AppId={{1CDB4F63-22EC-4A76-9F4E-17761441A129}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
DefaultDirName={localappdata}\Programs\AWS Profile Manager
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes
OutputDir=..\dist\installer
OutputBaseFilename=AWSProfileManager-Setup
SetupIconFile=..\assets\icon.ico
UninstallDisplayIcon={app}\{#MyAppExeName}
LicenseFile=..\LICENSE
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=lowest
ShowLanguageDialog=yes
UsePreviousLanguage=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"

[CustomMessages]
english.DesktopIcon=Create a desktop shortcut
english.ExtraIcons=Additional shortcuts:
english.LaunchApp=Launch AWS Profile Manager
spanish.DesktopIcon=Crear un acceso directo en el escritorio
spanish.ExtraIcons=Accesos directos adicionales:
spanish.LaunchApp=Iniciar AWS Profile Manager

[Tasks]
Name: "desktopicon"; Description: "{cm:DesktopIcon}"; GroupDescription: "{cm:ExtraIcons}"; Flags: unchecked

[Files]
Source: "..\dist\{#MyAppExeName}"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchApp}"; Flags: nowait postinstall skipifsilent
