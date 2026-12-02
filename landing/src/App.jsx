import { useEffect, useState } from 'react'

const REPO = 'https://github.com/jordonez19/aws_profile_manager_program'

const DL = `${REPO}/releases/latest/download`

// Nombres fijos: los genera .github/workflows/release.yml en cada release
const PLATFORMS = [
  {
    id: 'windows',
    name: 'Windows',
    req: 'Windows 10 / 11',
    glyph: '🪟',
    files: [
      { label: 'Instalador (.exe)', file: 'AWSProfileManager-Setup.exe', hint: 'Recomendado · sin permisos de administrador', primary: true },
      { label: 'Portable (.exe)', file: 'AWSProfileManager-Windows-portable.exe', hint: 'Un solo archivo, sin instalar' },
    ],
    note: 'Si SmartScreen avisa, pulsa “Más información → Ejecutar de todos modos” (el .exe no está firmado).',
  },
  {
    id: 'mac',
    name: 'macOS',
    req: 'macOS 11+ · Apple Silicon',
    glyph: '🍎',
    files: [{ label: 'AWSProfileManager.app (.zip)', file: 'AWSProfileManager-macOS.zip', hint: 'Descomprime y arrastra a Aplicaciones', primary: true }],
    note: 'La app no está firmada: la primera vez haz clic derecho → Abrir. En Macs Intel usa “Desde Python”.',
  },
  {
    id: 'linux',
    name: 'Linux',
    req: 'x86_64 · requiere Tk',
    glyph: '🐧',
    files: [
      { label: 'Binario (.tar.gz)', file: 'AWSProfileManager-Linux-x64.tar.gz', hint: 'tar -xzf y ejecuta ./AWSProfileManager', primary: true },
      { label: 'Script Bash (.sh)', file: 'aws_credentials.sh', hint: 'Versión de terminal, también para macOS' },
    ],
    note: 'Si falta Tk: sudo apt install python3-tk (o el equivalente de tu distro).',
  },
]

function detectOS() {
  if (typeof navigator === 'undefined') return 'windows'
  const ua = `${navigator.userAgent} ${navigator.platform || ''}`.toLowerCase()
  if (ua.includes('win')) return 'windows'
  if (ua.includes('mac')) return 'mac'
  if (ua.includes('linux') || ua.includes('x11')) return 'linux'
  return 'windows'
}

const FEATURES = [
  {
    icon: '⚡',
    title: 'Pega y listo',
    text: 'Pega el bloque export AWS_ACCESS_KEY_ID=… que te entrega AWS SSO / Isengard y la app extrae Access Key, Secret y Session Token por ti.',
  },
  {
    icon: '🗂️',
    title: 'Todos tus perfiles a la vista',
    text: 'Lista, crea, edita y borra perfiles de ~/.aws/credentials y ~/.aws/config desde una sola ventana, sin abrir un editor de texto.',
  },
  {
    icon: '✅',
    title: 'Verificación inmediata',
    text: 'Ejecuta sts get-caller-identity con boto3 o con la AWS CLI y te muestra Account, UserId y ARN para confirmar que las claves funcionan.',
  },
  {
    icon: '🛡️',
    title: 'Backups antes de borrar',
    text: 'Al eliminar perfiles puedes generar una copia con timestamp de credentials y config. Nada se pierde por un clic equivocado.',
  },
  {
    icon: '🔒',
    title: '100% local',
    text: 'Sin servidores, sin telemetría, sin cuentas. Solo lee y escribe los archivos de tu propio equipo y respeta AWS_SHARED_CREDENTIALS_FILE.',
  },
  {
    icon: '💻',
    title: 'Ventana o terminal',
    text: 'App de escritorio en Tkinter para Windows, macOS y Linux, y una versión Bash interactiva para quien vive en la terminal.',
  },
]

const STEPS = [
  {
    n: '01',
    title: 'Pega tus variables',
    text: 'Copia el bloque de exports desde tu consola de AWS y pégalo en “Credenciales rápidas”. Acepta export VAR=valor, VAR=valor y VAR = "valor".',
  },
  {
    n: '02',
    title: 'Extrae y guarda',
    text: 'Una expresión regular localiza las tres claves, el texto pegado se limpia de pantalla y el perfil se escribe en credentials y config con región y formato de salida.',
  },
  {
    n: '03',
    title: 'Verifica la conexión',
    text: 'Con un clic se llama a STS en un hilo aparte (la UI no se congela) y ves a qué cuenta e identidad pertenece el perfil.',
  },
]

const INTERNALS = [
  {
    file: '~/.aws/credentials',
    code: `[mi-perfil]
aws_access_key_id     = ASIA…
aws_secret_access_key = ••••••••
aws_session_token     = IQoJ…   # solo si existe`,
    text: 'Se lee y escribe con configparser. Si no hay token, se elimina el anterior para no dejar sesiones caducadas. En sistemas POSIX el archivo queda con chmod 600.',
  },
  {
    file: '~/.aws/config',
    code: `[profile mi-perfil]
region = us-east-1
output = json

[default]          # el perfil default no lleva prefijo
region = us-east-1`,
    text: 'Región y formato de salida van en config, con la convención de AWS: la sección es [profile nombre], salvo default.',
  },
]

const INSTALL_TABS = {
  exe: {
    label: 'Instalador Windows',
    lines: [
      ['c', '# Requisito: Windows + Python 3.8+ (comando py)'],
      ['p', 'py -m pip install --upgrade pyinstaller boto3'],
      ['p', 'py -m PyInstaller --noconfirm --clean --onefile --windowed `'],
      ['', '  --name AWSProfileManager --icon assets/icon.ico `'],
      ['', '  --add-data "assets/icon.ico;." `'],
      ['', '  --add-data "assets/icon.png;." app/aws_profile_manager.py'],
      ['p', '& "$env:LOCALAPPDATA\\Programs\\Inno Setup 6\\ISCC.exe" installer\\AWSProfileManager.iss'],
    ],
    note: 'Genera dist\\AWSProfileManager.exe y un instalador que no requiere permisos de administrador.',
  },
  py: {
    label: 'Desde Python',
    lines: [
      ['c', '# Funciona en Windows, macOS y Linux'],
      ['p', `git clone ${REPO}.git`],
      ['p', 'cd aws_profile_manager_program'],
      ['p', 'pip install boto3   # opcional'],
      ['p', 'python app/aws_profile_manager.py'],
    ],
    note: 'boto3 es opcional: sin él, la app usa el comando aws si está en el PATH.',
  },
  sh: {
    label: 'Terminal (Bash)',
    lines: [
      ['c', '# Requiere AWS CLI + Python 3 (Git Bash, Linux o macOS)'],
      ['p', 'bash scripts/aws_credentials.sh'],
      ['c', '# Opcional: dejarlo como comando global'],
      ['p', 'cp scripts/aws_credentials.sh ~/bin/aws-creds && chmod +x ~/bin/aws-creds'],
      ['p', 'aws-creds'],
    ],
    note: 'Menú interactivo: [0] limpiar perfiles, [1] crear uno nuevo, y el resto son tus perfiles.',
  },
}

function GithubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  )
}

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
      <div className="container nav__inner">
        <a href="#top" className="brand">
          <img src="./icon.svg" alt="" width="30" height="30" />
          <span>AWS Profile Manager</span>
        </a>
        <nav className="nav__links">
          <a href="#features">Características</a>
          <a href="#how">Cómo funciona</a>
          <a href="#download">Descargas</a>
          <a href="#opensource">Open source</a>
        </nav>
        <a className="btn btn--ghost btn--sm" href={REPO} target="_blank" rel="noreferrer">
          <GithubIcon /> GitHub
        </a>
      </div>
    </header>
  )
}

/* Mockup de la app de escritorio, hecho solo con HTML/CSS */
function AppMockup() {
  const profiles = ['default', 'dev-sandbox', 'prod-readonly', 'cliente-acme']
  return (
    <div className="win" aria-label="Vista previa de la aplicación">
      <div className="win__bar">
        <span className="dot dot--r" />
        <span className="dot dot--y" />
        <span className="dot dot--g" />
        <span className="win__title">AWS Profile Manager</span>
      </div>
      <div className="win__body">
        <div className="win__head">
          <strong>AWS Profile Manager</strong>
          <small>credentials: ~/.aws/credentials · config: ~/.aws/config</small>
        </div>
        <div className="win__grid">
          <div className="card">
            <h4>Perfiles</h4>
            <ul className="plist">
              {profiles.map((p, i) => (
                <li key={p} className={i === 1 ? 'sel' : ''}>
                  {p}
                </li>
              ))}
            </ul>
            <div className="mini-btns">
              <span>Actualizar</span>
              <span>＋ Nuevo</span>
              <span className="danger">Borrar</span>
            </div>
          </div>
          <div className="card">
            <h4>Editar perfil</h4>
            <label>Credenciales rápidas</label>
            <div className="paste">
              <span>export AWS_ACCESS_KEY_ID="ASIA…"</span>
              <span>export AWS_SECRET_ACCESS_KEY="••••"</span>
              <span>export AWS_SESSION_TOKEN="IQoJ…"</span>
            </div>
            <label>Access Key ID</label>
            <div className="field">ASIA<i>••••••••</i>Q7XP</div>
            <div className="row2">
              <div>
                <label>Región</label>
                <div className="field">us-east-1</div>
              </div>
              <div>
                <label>Salida</label>
                <div className="field">json</div>
              </div>
            </div>
            <div className="mini-btns mini-btns--end">
              <span>Extraer</span>
              <span className="primary">Guardar perfil</span>
              <span>Verificar</span>
            </div>
          </div>
        </div>
        <div className="log">
          <span className="ok">✔</span> Perfil “dev-sandbox” guardado
          <br />
          <span className="ok">✔</span> Account 123456789012 · arn:aws:sts::…:assumed-role/Dev
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <a className="pill" href={REPO} target="_blank" rel="noreferrer">
            <span className="pill__dot" /> Open source · Licencia MIT · Sin telemetría
          </a>
          <h1>
            Tus perfiles de AWS CLI,
            <br />
            <span className="grad">sin editar archivos a mano.</span>
          </h1>
          <p className="lead">
            AWS Profile Manager crea, edita, verifica y borra perfiles en <code>~/.aws/credentials</code> y{' '}
            <code>~/.aws/config</code>. Pega tus variables <code>AWS_*</code>, guarda y comprueba la conexión en
            segundos.
          </p>
          <div className="hero__cta">
            <a className="btn btn--primary" href="#download">
              ⬇ Descargar gratis
            </a>
            <a className="btn btn--ghost" href={REPO} target="_blank" rel="noreferrer">
              <GithubIcon /> Ver código
            </a>
          </div>
          <ul className="hero__meta">
            <li>Windows · macOS · Linux</li>
            <li>Python + Tkinter</li>
            <li>App y terminal</li>
          </ul>
        </div>
        <div className="hero__visual">
          <AppMockup />
        </div>
      </div>
    </section>
  )
}

function Problem() {
  return (
    <section className="section section--tight">
      <div className="container compare">
        <div className="compare__col compare__col--before">
          <span className="tag tag--bad">Antes</span>
          <h3>Copiar, pegar y rezar</h3>
          <ul>
            <li>Abrir credentials y config con el editor</li>
            <li>Acordarte de que en config es [profile nombre]</li>
            <li>Un token caducado olvidado rompe tu sesión</li>
            <li>Borrar un perfil sin backup… y adiós</li>
          </ul>
        </div>
        <div className="compare__col compare__col--after">
          <span className="tag tag--good">Con AWS Profile Manager</span>
          <h3>Pegar, guardar, verificar</h3>
          <ul>
            <li>Un bloque pegado rellena todos los campos</li>
            <li>Escribe ambos archivos con el formato correcto</li>
            <li>Reemplaza o elimina el session token viejo</li>
            <li>Backup con timestamp antes de borrar</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="section" id="features">
      <div className="container">
        <SectionHead eyebrow="Características" title="Todo lo que necesitas, nada de lo que no" />
        <div className="grid3">
          {FEATURES.map((f) => (
            <article className="fcard" key={f.title}>
              <div className="fcard__icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function SectionHead({ eyebrow, title, sub }) {
  return (
    <div className="shead">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  )
}

function How() {
  return (
    <section className="section section--alt" id="how">
      <div className="container">
        <SectionHead
          eyebrow="Cómo funciona"
          title="Tres pasos, cero fricción"
          sub="Por dentro es simple a propósito: archivos INI estándar de AWS y un par de llamadas a STS."
        />
        <div className="steps">
          {STEPS.map((s) => (
            <div className="step" key={s.n}>
              <span className="step__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>

        <h3 className="sub">Qué escribe exactamente</h3>
        <div className="grid2">
          {INTERNALS.map((i) => (
            <div className="code-card" key={i.file}>
              <div className="code-card__bar">{i.file}</div>
              <pre>{i.code}</pre>
              <p>{i.text}</p>
            </div>
          ))}
        </div>

        <div className="flow">
          <div className="flow__node">Variables <b>AWS_*</b></div>
          <span className="flow__arrow">→</span>
          <div className="flow__node">Parser <b>regex</b></div>
          <span className="flow__arrow">→</span>
          <div className="flow__node">Escribe <b>credentials + config</b></div>
          <span className="flow__arrow">→</span>
          <div className="flow__node">STS <b>get-caller-identity</b></div>
        </div>
      </div>
    </section>
  )
}

function Terminal() {
  return (
    <section className="section">
      <div className="container split">
        <div>
          <SectionHead
            eyebrow="Versión de terminal"
            title="¿Prefieres la consola? También."
            sub="scripts/aws_credentials.sh ofrece el mismo flujo en Bash: menú interactivo, colores que se desactivan solos con NO_COLOR y verificación automática al guardar."
          />
          <ul className="checks">
            <li>
              <code>[0]</code> limpia perfiles: por número, <code>todos</code> o <code>todo-absoluto</code>
            </li>
            <li>
              <code>[1]</code> crea uno nuevo pegando el bloque de exports
            </li>
            <li>Ofrece backup antes de borrar</li>
            <li>
              Confirma con <code>aws sts get-caller-identity</code>
            </li>
          </ul>
        </div>
        <div className="term" aria-label="Ejemplo de la versión de terminal">
          <div className="term__bar">
            <span className="dot dot--r" />
            <span className="dot dot--y" />
            <span className="dot dot--g" />
            <span className="win__title">bash — aws-creds</span>
          </div>
          <pre>
            <span className="t-or">◆ Profiles disponibles</span>
            {'\n'}
            <span className="t-gr">──────────────────────────────────────────────</span>
            {'\n'}
            {'  '}
            <b className="t-cy">[0]</b> Limpiar profiles antiguos{'\n'}
            {'  '}
            <b className="t-cy">[1]</b> Crear un profile nuevo{'\n'}
            {'  '}
            <b className="t-cy">[2]</b> default{'\n'}
            {'  '}
            <b className="t-cy">[3]</b> dev-sandbox{'\n\n'}
            <span className="t-or">❯</span> Pega el bloque export y presiona Enter 2 veces{'\n'}
            {'  '}export AWS_ACCESS_KEY_ID=ASIA…{'\n\n'}
            <span className="t-ok">✔</span> Profile “dev-sandbox” guardado{'\n'}
            <span className="t-ok">✔</span> Conexión verificada{'\n'}
            {'    '}
            <span className="t-gr">Account</span> 123456789012{'\n'}
            {'    '}
            <span className="t-gr">Arn    </span> arn:aws:sts::…:assumed-role/Dev
          </pre>
        </div>
      </div>
    </section>
  )
}

function Downloads() {
  const [os, setOs] = useState('windows')
  useEffect(() => setOs(detectOS()), [])
  const current = PLATFORMS.find((p) => p.id === os)
  const main = current.files.find((f) => f.primary)

  return (
    <section className="section" id="download">
      <div className="container">
        <SectionHead
          eyebrow="Descargas"
          title="Descarga para tu sistema"
          sub="Detectamos tu sistema operativo, pero puedes elegir cualquier otro."
        />

        <div className="dl-hero">
          <div>
            <span className="tag tag--good">Detectado: {current.name}</span>
            <h3>AWS Profile Manager para {current.name}</h3>
            <p>{current.req}</p>
          </div>
          <a className="btn btn--primary btn--lg" href={`${DL}/${main.file}`}>
            ⬇ Descargar {main.label}
          </a>
        </div>

        <div className="osgrid">
          {PLATFORMS.map((p) => (
            <article key={p.id} className={`os ${p.id === os ? 'os--on' : ''}`}>
              <div className="os__head">
                <span className="os__glyph">{p.glyph}</span>
                <div>
                  <h3>{p.name}</h3>
                  <small>{p.req}</small>
                </div>
              </div>
              <ul className="os__files">
                {p.files.map((f) => (
                  <li key={f.file}>
                    <a href={`${DL}/${f.file}`}>
                      <span>
                        <b>{f.label}</b>
                        <small>{f.hint}</small>
                      </span>
                      <span className="os__dl">⬇</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="os__note">{p.note}</p>
            </article>
          ))}
        </div>

        <div className="repo-bar">
          <div>
            <b>¿Prefieres el código fuente?</b>
            <span>Clona el repositorio, revisa cada línea o compílalo tú mismo.</span>
          </div>
          <div className="repo-bar__actions">
            <a className="btn btn--ghost" href={REPO} target="_blank" rel="noreferrer">
              <GithubIcon /> Ver en GitHub
            </a>
            <a className="btn btn--ghost" href={`${REPO}/archive/refs/heads/master.zip`}>
              ⬇ Descargar repo (.zip)
            </a>
            <a className="btn btn--ghost" href={`${REPO}/releases`} target="_blank" rel="noreferrer">
              Todas las versiones
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Install() {
  const [tab, setTab] = useState('exe')
  const [copied, setCopied] = useState(false)
  const current = INSTALL_TABS[tab]

  const copy = async () => {
    const text = current.lines
      .filter(([k]) => k !== 'c')
      .map(([, l]) => l)
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* el portapapeles puede no estar disponible */
    }
  }

  return (
    <section className="section section--alt" id="install">
      <div className="container">
        <SectionHead eyebrow="Desde el código" title="Compílalo o ejecútalo tú mismo" sub="Para desarrolladores, Macs Intel u otras distribuciones: tres caminos, el mismo resultado." />
        <div className="install">
          <div className="tabs" role="tablist">
            {Object.entries(INSTALL_TABS).map(([k, v]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                className={tab === k ? 'tab tab--on' : 'tab'}
                onClick={() => setTab(k)}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="code-card code-card--install">
            <div className="code-card__bar">
              <span>{current.label}</span>
              <button className="copy" onClick={copy}>
                {copied ? '¡Copiado!' : 'Copiar'}
              </button>
            </div>
            <pre>
              {current.lines.map(([kind, line], i) => (
                <span key={i} className={kind === 'c' ? 'c-comment' : ''}>
                  {kind === 'p' && <span className="c-prompt">$ </span>}
                  {line}
                  {'\n'}
                </span>
              ))}
            </pre>
          </div>
          <p className="install__note">{current.note}</p>
        </div>
      </div>
    </section>
  )
}

function Security() {
  return (
    <section className="section">
      <div className="container">
        <SectionHead
          eyebrow="Seguridad y transparencia"
          title="Tus credenciales no salen de tu equipo"
          sub="Es una herramienta pequeña y legible. Puedes auditarla entera en una tarde."
        />
        <div className="grid3">
          <div className="fcard">
            <h3>Sin red, salvo STS</h3>
            <p>
              La única llamada de red es <code>sts get-caller-identity</code>, y solo cuando tú pulsas “Verificar
              conexión”.
            </p>
          </div>
          <div className="fcard">
            <h3>Valores enmascarados</h3>
            <p>
              Las claves se muestran como <code>ASIA••••••••Q7XP</code> y el texto pegado se borra tras extraerlo.
            </p>
          </div>
          <div className="fcard">
            <h3>Archivos estándar</h3>
            <p>
              Usa el mismo formato INI que la AWS CLI y el SDK. Si dejas de usar la app, tus perfiles siguen
              funcionando.
            </p>
          </div>
        </div>
        <p className="disclaimer">
          Recomendación: usa credenciales temporales (SSO / STS) siempre que puedas y evita guardar claves de larga
          duración en tu equipo.
        </p>
      </div>
    </section>
  )
}

function OpenSource() {
  return (
    <section className="section section--cta" id="opensource">
      <div className="container cta">
        <img src="./icon.svg" alt="" width="72" height="72" />
        <h2>Open source, hecho para compartirse</h2>
        <p>
          El código es público y cada línea se puede leer, modificar y mejorar. Abre un issue, propone un cambio o
          adapta la herramienta a tu flujo de trabajo.
        </p>
        <div className="hero__cta hero__cta--center">
          <a className="btn btn--primary" href={REPO} target="_blank" rel="noreferrer">
            <GithubIcon /> Ver repositorio
          </a>
          <a className="btn btn--ghost" href={`${REPO}/issues`} target="_blank" rel="noreferrer">
            Reportar un problema
          </a>
        </div>
        <ul className="contrib">
          <li>⭐ Dale una estrella</li>
          <li>🐛 Reporta bugs</li>
          <li>🔧 Envía un Pull Request</li>
        </ul>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span className="brand brand--sm">
          <img src="./icon.svg" alt="" width="22" height="22" /> AWS Profile Manager
        </span>
        <span>Proyecto independiente, no afiliado a Amazon Web Services. AWS es marca de Amazon.com, Inc.</span>
        <a href={REPO} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Features />
        <How />
        <Terminal />
        <Downloads />
        <Install />
        <Security />
        <OpenSource />
      </main>
      <Footer />
    </>
  )
}
