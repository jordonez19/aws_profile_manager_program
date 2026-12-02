<div align="center">

<img src="assets/icon.svg" alt="AWS Profile Manager" width="120" />

# AWS Profile Manager

**Crea, edita, verifica y elimina perfiles de AWS CLI sin tocar archivos a mano.**

[![Release](https://img.shields.io/github/v/release/jordonez19/aws_profile_manager_program?color=2563eb)](https://github.com/jordonez19/aws_profile_manager_program/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-38bdf8.svg)](LICENSE)
![Platforms](https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-lightgrey)
![Idiomas](https://img.shields.io/badge/idiomas-ES%20%C2%B7%20EN-lightgrey)

[Descargar](https://github.com/jordonez19/aws_profile_manager_program/releases/latest) ·
[Sitio web](https://jordonez19.github.io/aws_profile_manager_program/) ·
[Reportar un problema](https://github.com/jordonez19/aws_profile_manager_program/issues)

</div>

---

Aplicación de escritorio (Python + Tkinter) y script de terminal (Bash) para administrar los
perfiles de `~/.aws/credentials` y `~/.aws/config`. Pegas el bloque
`export AWS_ACCESS_KEY_ID=...` que te entrega AWS, la herramienta extrae las claves, guarda
el perfil y verifica la conexión con `sts get-caller-identity`.

> **English:** desktop app and Bash script to create, edit, verify and delete AWS CLI
> profiles. Paste your `export AWS_*` block, save, and check the connection. The app,
> the installer and the script are available in English and Spanish.

## Qué hace

- **Extrae las claves de un bloque pegado:** acepta `export VAR=valor`, `VAR=valor` y
  `VAR = "valor"` para `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_SESSION_TOKEN`.
- **Gestiona perfiles:** lista (con `default` primero), crea, edita y elimina uno o varios a la vez.
- **Escribe los dos archivos:** claves en `credentials`; región y formato de salida en `config`
  (por defecto `us-east-1` y `json`).
- **Verifica la conexión:** muestra Account, UserId y ARN usando `boto3` o, si no está,
  la AWS CLI. En la app el botón solo se activa cuando el formulario coincide con lo guardado.
- **Respalda antes de borrar:** copia opcional `credentials.bak.<fecha>` y `config.bak.<fecha>`.
- **Español e inglés:** botones **ES / EN** en la app, selector en el instalador de Windows y
  `--lang en|es` en el script. La app recuerda tu elección.

## Descargas

Desde la [última versión](https://github.com/jordonez19/aws_profile_manager_program/releases/latest):

| Sistema | Archivo |
| --- | --- |
| Windows | `AWSProfileManager-Setup.exe` (instalador, sin permisos de administrador) o `AWSProfileManager-Windows-portable.exe` |
| macOS (Apple Silicon) | `AWSProfileManager-macOS.zip` |
| Linux x86_64 | `AWSProfileManager-Linux-x64.tar.gz` (requiere Tk) |
| Terminal (Linux / macOS / Git Bash) | `aws_credentials.sh` |

> Los binarios no están firmados. En Windows pulsa *Más información → Ejecutar de todas
> formas*; en macOS, clic derecho → *Abrir* la primera vez. En Linux, si falta Tk:
> `sudo apt install python3-tk`.

## Uso

### Aplicación de escritorio

1. Pega el bloque de variables en **Credenciales rápidas** y pulsa **Extraer credenciales**
   (el texto pegado se borra de la pantalla).
2. Ponle nombre al perfil, revisa región y formato de salida, y pulsa **Guardar perfil**.
3. Pulsa **Verificar conexión** para ver a qué cuenta pertenece.

Las claves se muestran enmascaradas en el registro de actividad (`ASIA••••••••Q7XP`).

### Terminal

Requiere **Bash 4+**, **AWS CLI** y **Python 3** (Git Bash, Linux o macOS; el Bash que trae
macOS es antiguo, instala uno nuevo con `brew install bash`).

```bash
bash scripts/aws_credentials.sh              # idioma automático según $LANG
bash scripts/aws_credentials.sh --lang en    # English
```

El menú muestra `[0]` limpiar perfiles, `[1]` crear uno nuevo, tus perfiles desde `[2]` y
`[L]` para cambiar de idioma. Al borrar acepta números separados por coma, `todos`
(menos `default`) o `todo-absoluto` (`all` / `everything` en inglés), y ofrece respaldo.
Para dejarlo como comando global:

```bash
mkdir -p ~/bin && cp scripts/aws_credentials.sh ~/bin/aws-creds && chmod +x ~/bin/aws-creds
```

### Variables de entorno

| Variable | Efecto |
| --- | --- |
| `AWS_SHARED_CREDENTIALS_FILE` | Ruta alternativa de `credentials` |
| `AWS_CONFIG_FILE` | Ruta alternativa de `config` |
| `AWS_CREDS_LANG` | Idioma del script (`es` / `en`) |
| `NO_COLOR` | Desactiva los colores del script |

## Cómo funciona

1. **Lectura y escritura:** usa `configparser` sobre `~/.aws/credentials` (claves; `chmod 600`
   en sistemas POSIX) y `~/.aws/config` (`[profile nombre]`, o `[default]` sin prefijo).
   Si el perfil no trae token, elimina el anterior para no dejar sesiones vencidas.
2. **Verificación:** en un hilo aparte (la ventana no se congela) llama a STS con `boto3`;
   si no está instalado, ejecuta `aws sts get-caller-identity` con un límite de 20 s.
3. **Borrado:** quita la sección de ambos archivos, con respaldo previo si lo pides.
4. **Idioma:** la app guarda tu elección en `~/.aws-profile-manager.json`; la primera vez
   usa el idioma del sistema.

La única llamada de red es a STS y solo cuando pides verificar. No hay telemetría.

## Ejecutar desde el código

Requiere Python 3.8+ con Tkinter. `boto3` es opcional.

```bash
git clone https://github.com/jordonez19/aws_profile_manager_program.git
cd aws_profile_manager_program
pip install boto3        # opcional
python app/aws_profile_manager.py
```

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

En macOS y Linux usa `:` en lugar de `;` en `--add-data`.

### Publicar una versión

Sube un tag `vX.Y.Z`; el workflow [release.yml](.github/workflows/release.yml) compila
Windows, macOS y Linux y los adjunta al Release con nombres fijos (la landing enlaza a
`releases/latest/download/<archivo>`). Si no arranca solo:
`gh workflow run release.yml --ref vX.Y.Z`.

```bash
git tag -a v1.2.0 -m "v1.2.0" && git push origin v1.2.0
```

## Estructura

```
app/         aplicación de escritorio (Python + Tkinter)
scripts/     versión de terminal (Bash)
installer/   script de Inno Setup (instalador de Windows, es/en)
assets/      iconos
landing/     sitio web (Vite + React + i18next, publicado en GitHub Pages)
.github/     workflows: release (binarios) y pages (landing)
```

## Landing

```bash
cd landing
pnpm install
pnpm dev      # desarrollo
pnpm build    # genera landing/dist
```

Los textos están en `landing/src/locales/es.json` y `en.json`.

## Seguridad

Usa credenciales temporales (SSO / STS) siempre que puedas y no subas nunca tus archivos
`~/.aws` a un repositorio.

## Contribuir

Los issues y pull requests son bienvenidos. Para cambios grandes, abre primero un issue
para conversarlo.

## Licencia

[MIT](LICENSE) © 2026 jordonez19. Proyecto independiente, no afiliado a Amazon Web Services.
