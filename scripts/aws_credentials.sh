#!/bin/bash
# AWS Profile Manager (terminal) · es / en
#
#   bash aws_credentials.sh              # idioma automático según $LANG
#   bash aws_credentials.sh --lang en    # English
#   bash aws_credentials.sh --lang es    # Español
#   AWS_CREDS_LANG=en bash aws_credentials.sh
#
# Dentro del menú, la opción [L] cambia el idioma al vuelo / [L] switches language.

REGION="us-east-1"

# =====================================================================
#  Idioma / Language
# =====================================================================
LANG_CODE="${AWS_CREDS_LANG:-}"
SHOW_HELP=0
while [ $# -gt 0 ]; do
    case "$1" in
        -l|--lang)  LANG_CODE="$2"; shift 2 ;;
        --lang=*)   LANG_CODE="${1#*=}"; shift ;;
        -h|--help)  SHOW_HELP=1; shift ;;
        *)          shift ;;
    esac
done

if [ -z "$LANG_CODE" ]; then
    case "${LC_ALL:-${LC_MESSAGES:-${LANG:-}}}" in
        es*|ES*) LANG_CODE="es" ;;
        *)       LANG_CODE="en" ;;
    esac
fi
case "$LANG_CODE" in es|en) ;; *) LANG_CODE="en" ;; esac

load_strings() {
    if [ "$LANG_CODE" == "es" ]; then
        M_USAGE="Uso: aws_credentials.sh [--lang es|en]"
        M_BANNER="🔐 AUTENTICACIÓN DE CREDENCIALES"
        M_CLEAN_TITLE="Limpiar profiles"
        M_OPTIONS="Opciones:"
        M_OPT_NUMBERS="números separados por coma"
        M_OPT_NUMBERS_EX="(ej: 1,3,5)"
        W_ALL="todos";           M_OPT_ALL="→ todos menos"
        W_EVERY="todo-absoluto"; M_OPT_EVERY="→ incluye"
        W_CANCEL="cancelar"
        M_ASK_DELETE="¿Qué profiles quieres BORRAR?"
        M_CANCELLED="Cancelado, no se borró nada."
        M_NONE_VALID="No se reconoció ningún profile válido para borrar."
        M_WILL_DELETE="Se van a borrar:"
        M_ASK_CONFIRM="¿Confirmas? (s/N):"
        M_ASK_BACKUP="¿Guardar un backup de las credenciales anteriores? (s/N):"
        M_DELETED_LABEL="Borrados:"
        M_DONE_BACKUP="🗑️  Listo. Backups guardados con la extensión"
        M_DONE_NOBACKUP="🗑️  Listo. Los profiles se borraron sin crear backups."
        M_NEW_TITLE="Nuevo profile"
        M_NO_PROFILES="No se encontraron profiles existentes."
        M_NEW_NAME="Nombre del nuevo profile:"
        M_SELECT_TITLE="Selecciona un profile"
        M_MENU_CLEAN="🧹 Limpiar profiles antiguos"
        M_MENU_CLEAN_HINT="(borrar los que no uses)"
        M_MENU_NEW="＋ Crear un profile nuevo"
        M_MENU_LANG="🌐 Switch to English"
        M_SELECT_OPTION="Selecciona una opción:"
        M_ERR_NAME="Error: debes indicar un nombre de profile."
        M_CREDS_TITLE="Credenciales para"
        M_PASTE_INFO="Pega las credenciales de AWS"
        M_PASTE_INFO2="(Access Key, Secret Key y Session Token)"
        M_PRESS="Presiona"
        M_ENTER_TWICE="Enter dos veces"
        M_WHEN_DONE="cuando termines."
        M_PASTE_HERE="pega aquí"
        M_ERR_EXTRACT="Error: No se pudieron extraer las credenciales correctamente"
        M_SUMMARY="Resumen"
        M_K_PROFILE="Profile"; M_K_REGION="Región"
        M_PRESENT="presente"; M_ABSENT="no incluido"
        M_CONFIGURED="Credenciales configuradas en el profile"
        M_VERIFYING="Verificando conexión"
        M_CONN_OK="Conexión exitosa"
        M_CONN_FAIL="No se pudo verificar la conexión"
        M_NEXT_TITLE="¿Qué deseas hacer?"
        M_NEXT_FINISH="Terminar"
        M_NEXT_ANOTHER="Registrar o actualizar otro profile"
        M_FINISHED="👋 Finalizado."
        M_INVALID="Opción inválida. Ingresa 1 o 2."
    else
        M_USAGE="Usage: aws_credentials.sh [--lang es|en]"
        M_BANNER="🔐 CREDENTIAL AUTHENTICATION"
        M_CLEAN_TITLE="Clean up profiles"
        M_OPTIONS="Options:"
        M_OPT_NUMBERS="comma-separated numbers"
        M_OPT_NUMBERS_EX="(e.g. 1,3,5)"
        W_ALL="all";             M_OPT_ALL="→ everything except"
        W_EVERY="everything";    M_OPT_EVERY="→ includes"
        W_CANCEL="cancel"
        M_ASK_DELETE="Which profiles do you want to DELETE?"
        M_CANCELLED="Cancelled, nothing was deleted."
        M_NONE_VALID="No valid profile was recognized for deletion."
        M_WILL_DELETE="About to delete:"
        M_ASK_CONFIRM="Confirm? (y/N):"
        M_ASK_BACKUP="Save a backup of the previous credentials? (y/N):"
        M_DELETED_LABEL="Deleted:"
        M_DONE_BACKUP="🗑️  Done. Backups saved with extension"
        M_DONE_NOBACKUP="🗑️  Done. Profiles were deleted without creating backups."
        M_NEW_TITLE="New profile"
        M_NO_PROFILES="No existing profiles found."
        M_NEW_NAME="New profile name:"
        M_SELECT_TITLE="Select a profile"
        M_MENU_CLEAN="🧹 Clean up old profiles"
        M_MENU_CLEAN_HINT="(delete the ones you don't use)"
        M_MENU_NEW="＋ Create a new profile"
        M_MENU_LANG="🌐 Cambiar a español"
        M_SELECT_OPTION="Select an option:"
        M_ERR_NAME="Error: you must provide a profile name."
        M_CREDS_TITLE="Credentials for"
        M_PASTE_INFO="Paste your AWS credentials"
        M_PASTE_INFO2="(Access Key, Secret Key and Session Token)"
        M_PRESS="Press"
        M_ENTER_TWICE="Enter twice"
        M_WHEN_DONE="when you are done."
        M_PASTE_HERE="paste here"
        M_ERR_EXTRACT="Error: could not extract the credentials correctly"
        M_SUMMARY="Summary"
        M_K_PROFILE="Profile"; M_K_REGION="Region"
        M_PRESENT="present"; M_ABSENT="not included"
        M_CONFIGURED="Credentials configured in profile"
        M_VERIFYING="Verifying connection"
        M_CONN_OK="Connection successful"
        M_CONN_FAIL="Could not verify the connection"
        M_NEXT_TITLE="What would you like to do?"
        M_NEXT_FINISH="Finish"
        M_NEXT_ANOTHER="Register or update another profile"
        M_FINISHED="👋 Done."
        M_INVALID="Invalid option. Enter 1 or 2."
    fi
}
load_strings

toggle_lang() {
    if [ "$LANG_CODE" == "es" ]; then LANG_CODE="en"; else LANG_CODE="es"; fi
    load_strings
}

if [ "$SHOW_HELP" == "1" ]; then
    echo "$M_USAGE"
    exit 0
fi

# =====================================================================
#  Estilos (se desactivan solos si no es una terminal o si NO_COLOR=1)
# =====================================================================
if [ -t 1 ] && [ -z "$NO_COLOR" ]; then
    RST=$'\033[0m';  BOLD=$'\033[1m';  DIM=$'\033[2m'
    RED=$'\033[38;5;203m';    GREEN=$'\033[38;5;114m'
    YELLOW=$'\033[38;5;221m'; BLUE=$'\033[38;5;75m'
    CYAN=$'\033[38;5;80m';    ORANGE=$'\033[38;5;208m'
    GRAY=$'\033[38;5;245m';   WHITE=$'\033[97m'
else
    RST=""; BOLD=""; DIM=""; RED=""; GREEN=""; YELLOW=""
    BLUE=""; CYAN=""; ORANGE=""; GRAY=""; WHITE=""
fi

line()  { printf '  %s%s%s\n' "$GRAY" "──────────────────────────────────────────────────" "$RST"; }
title() { echo; printf '  %s%s◆ %s%s\n' "$BOLD" "$ORANGE" "$1" "$RST"; line; }
info()  { printf '  %sℹ%s  %s\n' "$BLUE"   "$RST" "$1"; }
ok()    { printf '  %s✔%s  %s\n' "$GREEN"  "$RST" "$1"; }
warn()  { printf '  %s⚠%s  %s\n' "$YELLOW" "$RST" "$1"; }
err()   { printf '  %s✖%s  %s\n' "$RED"    "$RST" "$1"; }
opt()   { printf '    %s%s[%s]%s %s\n' "$BOLD" "$CYAN" "$1" "$RST" "$2"; }
kv()    { printf '    %s%-15s%s %s\n' "$GRAY" "$1" "$RST" "$2"; }

# ask VARIABLE "Texto de la pregunta"
ask() {
    local __var="$1"; shift
    read -rp "  ${ORANGE}❯${RST} ${BOLD}$*${RST} " "$__var"
}

# Oculta la mayor parte de una credencial al mostrarla
mask() {
    local s="$1"
    if [ ${#s} -le 8 ]; then
        echo "••••••••"
    else
        echo "${s:0:4}••••••••${s: -4}"
    fi
}

# Lista de profiles con formato (resalta 'default')
print_profiles() {
    local i="${1:-1}"
    for p in "${PROFILES[@]}"; do
        if [ "$p" == "default" ]; then
            opt "$i" "${WHITE}$p${RST} ${DIM}(default)${RST}"
        else
            opt "$i" "${WHITE}$p${RST}"
        fi
        ((i++))
    done
}

banner() {
    echo
    printf '%s%s' "$ORANGE" "$BOLD"
    cat <<'EOF'
          █████╗ ██╗    ██╗███████╗
         ██╔══██╗██║    ██║██╔════╝
         ███████║██║ █╗ ██║███████╗
         ██╔══██║██║███╗██║╚════██║
         ██║  ██║╚███╔███╔╝███████║
         ╚═╝  ╚═╝ ╚══╝╚══╝ ╚══════╝
EOF
    printf '%s' "$RST"
    printf '     %s━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━%s\n' "$GRAY" "$RST"
    printf '       %s%s%s%s\n' "$BOLD" "$WHITE" "$M_BANNER" "$RST"
    printf '          %sProfile Manager · %s%s\n' "$DIM" "$REGION" "$RST"
    printf '     %s━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━%s\n' "$GRAY" "$RST"
}

banner

# --- Selección o creación de profile ---
mapfile -t PROFILES < <(aws configure list-profiles 2>/dev/null | tr -d '\r')

# Fallback: si el subcomando no devolvió nada, leemos el archivo directamente
if [ ${#PROFILES[@]} -eq 0 ]; then
    CRED_FILE="${AWS_SHARED_CREDENTIALS_FILE:-$HOME/.aws/credentials}"
    if [ -f "$CRED_FILE" ]; then
        mapfile -t PROFILES < <(grep -oE '^\[[^]]+\]' "$CRED_FILE" | tr -d '[]\r')
    fi
fi

cleanup_profiles() {
    local CRED_FILE="${AWS_SHARED_CREDENTIALS_FILE:-$HOME/.aws/credentials}"
    local CONFIG_FILE="${AWS_CONFIG_FILE:-$HOME/.aws/config}"

    title "$M_CLEAN_TITLE"
    print_profiles
    echo
    printf '    %s%s%s\n' "$DIM" "$M_OPTIONS" "$RST"
    printf '    %s• %s  %s%s%s\n' "$GRAY" "$M_OPT_NUMBERS" "$DIM" "$M_OPT_NUMBERS_EX" "$RST"
    printf '    %s• %s%s%s%s  %s %sdefault%s\n' "$GRAY" "$YELLOW" "$W_ALL" "$RST" "$GRAY" "$M_OPT_ALL" "$WHITE" "$RST"
    printf '    %s• %s%s%s%s  %s %sdefault%s\n' "$GRAY" "$RED" "$W_EVERY" "$RST" "$GRAY" "$M_OPT_EVERY" "$WHITE" "$RST"
    printf '    %s• %s%s%s\n' "$GRAY" "$CYAN" "$W_CANCEL" "$RST"
    echo
    ask DEL_INPUT "$M_ASK_DELETE"

    # Se aceptan las palabras en ambos idiomas
    case "$DEL_INPUT" in
        ""|cancelar|cancel)
            info "$M_CANCELLED"
            return
            ;;
    esac

    local TO_DELETE=()
    if [ "$DEL_INPUT" == "todos" ] || [ "$DEL_INPUT" == "all" ]; then
        for p in "${PROFILES[@]}"; do
            [ "$p" != "default" ] && TO_DELETE+=("$p")
        done
    elif [ "$DEL_INPUT" == "todo-absoluto" ] || [ "$DEL_INPUT" == "everything" ]; then
        TO_DELETE=("${PROFILES[@]}")
    else
        IFS=',' read -ra NUMS <<< "$DEL_INPUT"
        for n in "${NUMS[@]}"; do
            n="$(echo "$n" | tr -d '[:space:]')"
            if [[ "$n" =~ ^[0-9]+$ ]] && [ "$n" -ge 1 ] && [ "$n" -le ${#PROFILES[@]} ]; then
                TO_DELETE+=("${PROFILES[$((n-1))]}")
            fi
        done
    fi

    if [ ${#TO_DELETE[@]} -eq 0 ]; then
        warn "$M_NONE_VALID"
        return
    fi

    echo
    warn "$M_WILL_DELETE ${RED}${BOLD}${TO_DELETE[*]}${RST}"
    ask CONFIRM "$M_ASK_CONFIRM"
    if [[ ! "$CONFIRM" =~ ^[sSyY]$ ]]; then
        info "$M_CANCELLED"
        return
    fi

    local CREATE_BACKUP="n"
    local TS=""
    ask CREATE_BACKUP "$M_ASK_BACKUP"

    if [[ "$CREATE_BACKUP" =~ ^[sSyY]$ ]]; then
        TS="$(date +%Y%m%d%H%M%S)"
        [ -f "$CRED_FILE" ] && cp "$CRED_FILE" "${CRED_FILE}.bak.${TS}"
        [ -f "$CONFIG_FILE" ] && cp "$CONFIG_FILE" "${CONFIG_FILE}.bak.${TS}"
    fi

    printf '  %s' "$GRAY"
    python3 - "$M_DELETED_LABEL" "$CRED_FILE" "$CONFIG_FILE" "${TO_DELETE[@]}" <<'PYEOF'
import configparser
import sys

label, cred_file, config_file, *to_delete = sys.argv[1:]

# credentials: secciones = [nombre]
cp = configparser.RawConfigParser()
cp.read(cred_file)
for name in to_delete:
    cp.remove_section(name)
with open(cred_file, "w") as f:
    cp.write(f)

# config: secciones = [profile nombre], excepto [default]
cp2 = configparser.RawConfigParser()
cp2.read(config_file)
for name in to_delete:
    section = "default" if name == "default" else f"profile {name}"
    cp2.remove_section(section)
with open(config_file, "w") as f:
    cp2.write(f)

print(label, ", ".join(to_delete))
PYEOF
    printf '%s' "$RST"

    if [[ "$CREATE_BACKUP" =~ ^[sSyY]$ ]]; then
        ok "$M_DONE_BACKUP ${CYAN}.bak.${TS}${RST}"
    else
        ok "$M_DONE_NOBACKUP"
    fi

    # Refrescar la lista de profiles
    mapfile -t PROFILES < <(aws configure list-profiles 2>/dev/null | tr -d '\r')
}

PROFILE=""
while [ -z "$PROFILE" ]; do
    if [ ${#PROFILES[@]} -eq 0 ]; then
        title "$M_NEW_TITLE"
        info "$M_NO_PROFILES"
        ask PROFILE "$M_NEW_NAME"
    else
        title "$M_SELECT_TITLE"
        opt "0" "${YELLOW}${M_MENU_CLEAN}${RST} ${DIM}${M_MENU_CLEAN_HINT}${RST}"
        opt "1" "${GREEN}${M_MENU_NEW}${RST}"
        print_profiles 2
        opt "L" "${DIM}${M_MENU_LANG}${RST}"
        echo
        ask OPTION "$M_SELECT_OPTION"

        if [ "$OPTION" == "0" ]; then
            cleanup_profiles
            continue
        elif [ "$OPTION" == "l" ] || [ "$OPTION" == "L" ]; then
            toggle_lang
            continue
        elif [ "$OPTION" == "1" ]; then
            ask PROFILE "$M_NEW_NAME"
        elif [[ "$OPTION" =~ ^[0-9]+$ ]] && [ "$OPTION" -ge 2 ] && [ "$OPTION" -le $(( ${#PROFILES[@]} + 1 )) ]; then
            PROFILE="${PROFILES[$((OPTION-2))]}"
        else
            ask PROFILE "$M_NEW_NAME"
        fi
    fi
done

if [ -z "$PROFILE" ]; then
    err "$M_ERR_NAME"
    exit 1
fi

title "$M_CREDS_TITLE [${WHITE}${PROFILE}${ORANGE}]"
info "$M_PASTE_INFO ${DIM}${M_PASTE_INFO2}${RST}"
info "$M_PRESS ${BOLD}${M_ENTER_TWICE}${RST} $M_WHEN_DONE"
printf '  %s┌─ %s ───────────────────────────────────%s\n' "$GRAY" "$M_PASTE_HERE" "$RST"

# Leer todas las líneas hasta que se encuentre una línea vacía
CREDENTIALS=""
while IFS= read -r line; do
    if [ -z "$line" ]; then
        break
    fi
    CREDENTIALS="$CREDENTIALS$line"$'\n'
done
printf '  %s└───────────────────────────────────────────────%s\n' "$GRAY" "$RST"

# Extraer las credenciales usando expresiones regulares
ACCESS_KEY=$(echo "$CREDENTIALS" | grep -o 'export AWS_ACCESS_KEY_ID=.*' | cut -d'=' -f2 | tr -d '"')
SECRET_KEY=$(echo "$CREDENTIALS" | grep -o 'export AWS_SECRET_ACCESS_KEY=.*' | cut -d'=' -f2 | tr -d '"')
SESSION_TOKEN=$(echo "$CREDENTIALS" | grep -o 'export AWS_SESSION_TOKEN=.*' | cut -d'=' -f2 | tr -d '"')

if [ -z "$ACCESS_KEY" ] || [ -z "$SECRET_KEY" ]; then
    err "$M_ERR_EXTRACT"
    exit 1
fi

title "$M_SUMMARY"
kv "$M_K_PROFILE"  "${WHITE}${PROFILE}${RST}"
kv "Access Key"    "$(mask "$ACCESS_KEY")"
kv "Secret Key"    "$(mask "$SECRET_KEY")"
if [ -n "$SESSION_TOKEN" ]; then
    kv "Session Token" "${GREEN}${M_PRESENT}${RST}"
else
    kv "Session Token" "${DIM}${M_ABSENT}${RST}"
fi
kv "$M_K_REGION"   "$REGION"
kv "Output"        "json"
echo

aws configure set aws_access_key_id "$ACCESS_KEY" --profile "$PROFILE"
aws configure set aws_secret_access_key "$SECRET_KEY" --profile "$PROFILE"
aws configure set region "$REGION" --profile "$PROFILE"
aws configure set output "json" --profile "$PROFILE"

if [ -n "$SESSION_TOKEN" ]; then
  aws configure set aws_session_token "$SESSION_TOKEN" --profile "$PROFILE"
fi

ok "$M_CONFIGURED ${BOLD}[$PROFILE]${RST}."

title "$M_VERIFYING"
if IDENTITY=$(aws sts get-caller-identity --profile "$PROFILE" --output json 2>&1); then
    ACCOUNT=$(echo "$IDENTITY" | grep -o '"Account": *"[^"]*"' | cut -d'"' -f4)
    ARN=$(echo "$IDENTITY"     | grep -o '"Arn": *"[^"]*"'     | cut -d'"' -f4)
    USERID=$(echo "$IDENTITY"  | grep -o '"UserId": *"[^"]*"'  | cut -d'"' -f4)
    ok "${GREEN}${BOLD}${M_CONN_OK}${RST}"
    echo
    kv "Account" "${WHITE}${ACCOUNT}${RST}"
    kv "UserId"  "$USERID"
    kv "Arn"     "${CYAN}${ARN}${RST}"
else
    err "${RED}${BOLD}${M_CONN_FAIL}${RST}"
    printf '%s%s%s\n' "$DIM" "$IDENTITY" "$RST" | sed 's/^/    /'
fi

while true; do
    title "$M_NEXT_TITLE"
    opt "1" "$M_NEXT_FINISH"
    opt "2" "$M_NEXT_ANOTHER"
    echo
    ask NEXT_ACTION "$M_SELECT_OPTION"

    case "$NEXT_ACTION" in
        1)
            echo
            printf '  %s%s%s%s\n\n' "$BOLD" "$ORANGE" "$M_FINISHED" "$RST"
            exit 0
            ;;
        2)
            exec "$0" --lang "$LANG_CODE"
            ;;
        *)
            warn "$M_INVALID"
            ;;
    esac
done
