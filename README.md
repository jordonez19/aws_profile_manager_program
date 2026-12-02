<div align="center">

<img src="assets/icon.svg" alt="AWS Profile Manager" width="120" />

# AWS Profile Manager

**Crea, edita, verifica y borra perfiles de AWS CLI sin tocar archivos a mano.**

[![Release](https://img.shields.io/github/v/release/jordonez19/aws_profile_manager_program?color=2563eb)](https://github.com/jordonez19/aws_profile_manager_program/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-38bdf8.svg)](LICENSE)
![Platforms](https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-lightgrey)

[Descargar](https://github.com/jordonez19/aws_profile_manager_program/releases/latest) ·
[Sitio web](https://jordonez19.github.io/aws_profile_manager_program/) ·
[Reportar un problema](https://github.com/jordonez19/aws_profile_manager_program/issues)

</div>

---

Aplicación de escritorio (Tkinter) y script de terminal (Bash) para administrar los
perfiles de `~/.aws/credentials` y `~/.aws/config`. Pegas el bloque
`export AWS_ACCESS_KEY_ID=...` que te entrega AWS, la app extrae las claves, guarda el
perfil y verifica la conexión con `sts get-caller-identity`.

## Características

- **Pega y listo:** extrae Access Key, Secret Key y Session Token de un bloque `export`.
- **Gestión completa:** lista, crea, edita y borra perfiles.
- **Verificación:** muestra Account, UserId y ARN usando `boto3` o la AWS CLI.
- **Backups:** copia con timestamp de `credentials` y `config` antes de borrar.
- **Local:** sin servidores ni telemetría. Respeta `AWS_SHARED_CREDENTIALS_FILE` y `AWS_CONFIG_FILE`.
- **Multiplataforma:** Windows, macOS y Linux, en ventana o en terminal.
- **Español e inglés:** botones **ES / EN** en la app, `--lang en|es` (u opción `[L]`) en el script y selector de idioma en el instalador de Windows.

## Descargas

Desde la [última versión](https://github.com/jordonez19/aws_profile_manager_program/releases/latest):

| Sistema | Archivo |
| --- | --- |
| Windows | `AWSProfileManager-Setup.exe` (instalador, sin admin) o `AWSProfileManager-Windows-portable.exe` |
| macOS (Apple Silicon) | `AWSProfileManager-macOS.zip` |
| Linux x86_64 | `AWSProfileManager-Linux-x64.tar.gz` |
| Terminal (Linux/macOS/Git Bash) | `aws_credentials.sh` |

> Los binarios no están firmados. En Windows pulsa *Más información → Ejecutar de todos
> modos*; en macOS, clic derecho → *Abrir* la primera vez.

## Ejecutar desde el código

Requiere Python 3.8+ con Tkinter. `boto3` es opcional (sin él se usa el comando `aws`).

```bash
git clone https://github.com/jordonez19/aws_profile_manager_program.git
cd aws_profile_manager_program
pip install boto3        # opcional
python app/aws_profile_manager.py
```

### Versión de terminal

Requiere AWS CLI y Python 3 (Git Bash, Linux o macOS).

```bash
bash scripts/aws_credentials.sh              # idioma automático según $LANG
bash scripts/aws_credentials.sh --lang en    # English
```

El menú muestra `[0] Limpiar profiles antiguos`, `[1] Crear un profile nuevo` y, desde
`[2]`, tus perfiles. Para borrar acepta números separados por coma, `todos` (menos
`default`) o `todo-absoluto`, y ofrece backup previo.

## Cómo funciona

1. Un regex localiza `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_SESSION_TOKEN`
   (acepta `export VAR=valor`, `VAR=valor` y `VAR = "valor"`).
2. Con `configparser` escribe `~/.aws/credentials` (claves, `chmod 600` en POSIX) y
   `~/.aws/config` (`[profile nombre]`, región y salida; `[default]` sin prefijo).
   Si no hay token, elimina el anterior.
3. En un hilo aparte llama a STS y muestra la identidad.

## Compilar

```powershell
py -m pip install --upgrade pyinstaller boto3

# Ejecutable portable -> dist\AWSProfileManager.exe
py -m PyInstaller --noconfirm --clean --onefile --windowed `
  --name AWSProfileManager --icon assets/icon.ico `
  --add-data "assets/icon.ico;." --add-data "assets/icon.png;." `
  app/aws_profile_manager.py

# Instalador (requiere Inno Setup 6) -> dist\installer\AWSProfileManager-Setup.exe
& "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe" installer\AWSProfileManager.iss
```

En macOS/Linux usa `:` en lugar de `;` en `--add-data`. Los releases se generan solos
con GitHub Actions al subir un tag `vX.Y.Z` (ver [release.yml](.github/workflows/release.yml)).

## Estructura

```
app/         aplicación de escritorio (Python + Tkinter)
scripts/     versión de terminal (Bash)
installer/   script de Inno Setup para el instalador de Windows
assets/      iconos
landing/     sitio web (Vite + React, publicado en GitHub Pages)
.github/     workflows de release y de despliegue de la landing
```

## Landing

```bash
cd landing
pnpm install
pnpm dev      # desarrollo
pnpm build    # genera landing/dist
```

## Seguridad

Usa credenciales temporales (SSO / STS) siempre que puedas y no subas nunca tus
archivos `~/.aws` a un repositorio. La única llamada de red de la app es
`sts get-caller-identity`, y solo cuando pulsas *Verificar conexión*.

## Contribuir

Los issues y pull requests son bienvenidos. Para cambios grandes, abre primero un issue
para conversarlo.

## Licencia

[MIT](LICENSE) © 2026 jordonez19. Proyecto independiente, no afiliado a Amazon Web Services.
