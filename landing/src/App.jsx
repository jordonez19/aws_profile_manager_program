import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Trans, useTranslation } from 'react-i18next'
import { FaApple, FaGithub, FaLinux, FaWindows } from 'react-icons/fa6'
import {
  LuArchive, LuBug, LuClipboardPaste, LuDownload, LuGitPullRequest, LuLanguages,
  LuListChecks, LuMonitorSmartphone, LuShieldCheck, LuStar,
} from 'react-icons/lu'
import { LANGUAGES } from './i18n.js'

const REPO = 'https://github.com/jordonez19/aws_profile_manager_program'
const DL = `${REPO}/releases/latest/download`
const ease = [0.22, 1, 0.36, 1]

/* <Rich k="clave.json" /> renderiza texto con <code> y <b> embebidos */
const Rich = ({ k }) => <Trans i18nKey={k} components={{ code: <code />, b: <b /> }} />

/* ---------- Motion helpers ---------- */
const Reveal = ({ children, delay = 0, y = 28, className, as = 'div' }) => {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}
    </Tag>
  )
}

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.95 } } }
const rise = { hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } }

/* ---------- Datos que no se traducen (archivos, iconos) ---------- */
const FEATURE_ICONS = [LuClipboardPaste, LuListChecks, LuShieldCheck, LuArchive, LuMonitorSmartphone, LuLanguages]
const CONTRIB_ICONS = [LuStar, LuBug, LuGitPullRequest]

const PLATFORMS = [
  {
    id: 'windows',
    name: 'Windows',
    Glyph: FaWindows,
    files: [
      { key: 'setup', file: 'AWSProfileManager-Setup.exe', label: 'AWSProfileManager-Setup.exe', primary: true },
      { key: 'portable', file: 'AWSProfileManager-Windows-portable.exe' },
    ],
  },
  {
    id: 'mac',
    name: 'macOS',
    Glyph: FaApple,
    files: [{ key: 'app', file: 'AWSProfileManager-macOS.zip', primary: true }],
  },
  {
    id: 'linux',
    name: 'Linux',
    Glyph: FaLinux,
    files: [
      { key: 'bin', file: 'AWSProfileManager-Linux-x64.tar.gz', primary: true },
      { key: 'sh', file: 'aws_credentials.sh' },
    ],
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

const GithubIcon = () => <FaGithub size={18} aria-hidden="true" />

/* ---------- Pantalla de carga ---------- */
function Splash() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const id = setTimeout(() => setShow(false), 1100)
    return () => clearTimeout(id)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease } }}
          aria-hidden="true"
        >
          <motion.img
            src="./icon.svg"
            alt=""
            width="96"
            height="96"
            initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 1.25, opacity: 0, transition: { duration: 0.5, ease } }}
            transition={{ type: 'spring', stiffness: 160, damping: 14 }}
          />
          <motion.div className="splash__bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease }} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Navegación + selector de idioma ---------- */
function LangSwitch() {
  const { i18n, t } = useTranslation()
  const current = (i18n.resolvedLanguage || 'es').slice(0, 2)
  return (
    <div className="lang" role="group" aria-label={t('nav.language')}>
      {LANGUAGES.map((l) => (
        <button
          key={l}
          className={current === l ? 'lang__btn lang__btn--on' : 'lang__btn'}
          aria-pressed={current === l}
          onClick={() => i18n.changeLanguage(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

function Nav() {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <motion.header
      className={`nav ${scrolled ? 'nav--solid' : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease, delay: 1.0 }}
    >
      <div className="container nav__inner">
        <a href="#top" className="brand">
          <img src="./icon.svg" alt="" width="30" height="30" />
          <span>AWS Profile Manager</span>
        </a>
        <nav className="nav__links">
          <a href="#features">{t('nav.features')}</a>
          <a href="#how">{t('nav.how')}</a>
          <a href="#download">{t('nav.download')}</a>
          <a href="#opensource">{t('nav.opensource')}</a>
        </nav>
        <div className="nav__right">
          <LangSwitch />
          <a className="btn btn--ghost btn--sm" href={REPO} target="_blank" rel="noreferrer">
            <GithubIcon /> GitHub
          </a>
        </div>
      </div>
    </motion.header>
  )
}

/* Mockup de la app (la interfaz real está en español) */
function AppMockup() {
  const profiles = ['default', 'dev-sandbox', 'prod-readonly', 'cliente-acme']
  return (
    <div className="win" aria-hidden="true">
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
            <div className="field">
              ASIA<i>••••••••</i>Q7XP
            </div>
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
  const { t } = useTranslation()
  const meta = t('hero.meta', { returnObjects: true })
  return (
    <section className="hero" id="top">
      <motion.div
        className="hero__glow"
        aria-hidden="true"
        animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.06, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="container hero__inner">
        <motion.div className="hero__copy" variants={stagger} initial="hidden" animate="show">
          <motion.a variants={rise} className="pill" href={REPO} target="_blank" rel="noreferrer">
            <span className="pill__dot" /> {t('hero.pill')}
          </motion.a>
          <motion.h1 variants={rise}>
            {t('hero.title1')}
            <br />
            <span className="grad">{t('hero.title2')}</span>
          </motion.h1>
          <motion.p variants={rise} className="lead">
            <Rich k="hero.lead" />
          </motion.p>
          <motion.div variants={rise} className="hero__cta">
            <a className="btn btn--primary" href="#download">
              <LuDownload size={18} aria-hidden="true" /> {t('hero.cta_download')}
            </a>
            <a className="btn btn--ghost" href={REPO} target="_blank" rel="noreferrer">
              <GithubIcon /> {t('hero.cta_code')}
            </a>
          </motion.div>
          <motion.ul variants={rise} className="hero__meta">
            {meta.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </motion.ul>
        </motion.div>
        <motion.div
          className="hero__visual"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <img
            className="hero__image"
            src="./hero-key-avatar.webp"
            alt={t('hero.image_alt')}
            width="1100"
            height="1100"
            fetchPriority="high"
          />
        </motion.div>
      </div>
    </section>
  )
}

function SectionHead({ eyebrow, title, sub }) {
  return (
    <Reveal className="shead">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </Reveal>
  )
}

function Features() {
  const { t } = useTranslation()
  const items = t('features.items', { returnObjects: true })
  return (
    <section className="section" id="features">
      <div className="container">
        <SectionHead eyebrow={t('features.eyebrow')} title={t('features.title')} />
        <div className="grid3">
          {items.map((f, i) => (
            <Reveal as="article" className="fcard" key={f.title} delay={(i % 3) * 0.1}>
              <div className="fcard__icon">{(() => { const Icon = FEATURE_ICONS[i]; return <Icon size={22} aria-hidden="true" /> })()}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function How() {
  const { t } = useTranslation()
  const steps = t('how.steps', { returnObjects: true })
  return (
    <section className="section section--alt" id="how">
      <div className="container">
        <SectionHead eyebrow={t('how.eyebrow')} title={t('how.title')} />
        <div className="how-split">
          <div className="steps">
            {steps.map((s, i) => (
              <Reveal className="step" key={s.title} delay={i * 0.12}>
                <span className="step__n">{`0${i + 1}`}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.15}>
            <AppMockup />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Terminal() {
  const { t } = useTranslation()
  const checks = t('terminal.checks', { returnObjects: true })
  return (
    <section className="section">
      <div className="container split">
        <div>
          <SectionHead eyebrow={t('terminal.eyebrow')} title={t('terminal.title')} sub={t('terminal.sub')} />
          <Reveal>
            <ul className="checks">
              {checks.map((_, i) => (
                <li key={i}>
                  <Rich k={`terminal.checks.${i}`} />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="term" aria-hidden="true">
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
              {'\n  '}
              <b className="t-cy">[0]</b> Limpiar profiles antiguos{'\n  '}
              <b className="t-cy">[1]</b> Crear un profile nuevo{'\n  '}
              <b className="t-cy">[2]</b> default{'\n  '}
              <b className="t-cy">[3]</b> dev-sandbox{'\n\n'}
              <span className="t-or">❯</span> Pega el bloque export y presiona Enter 2 veces{'\n  '}
              export AWS_ACCESS_KEY_ID=ASIA…{'\n\n'}
              <span className="t-ok">✔</span> Profile “dev-sandbox” guardado{'\n'}
              <span className="t-ok">✔</span> Conexión verificada{'\n    '}
              <span className="t-gr">Account</span> 123456789012{'\n    '}
              <span className="t-gr">Arn    </span> arn:aws:sts::…:assumed-role/Dev
            </pre>
          </div>
          <p className="caption">{t('terminal.caption')}</p>
        </Reveal>
      </div>
    </section>
  )
}

function Downloads() {
  const { t } = useTranslation()
  const [os, setOs] = useState('windows')
  useEffect(() => setOs(detectOS()), [])
  const current = PLATFORMS.find((p) => p.id === os)
  const main = current.files.find((f) => f.primary)
  const label = (p, f) => t(`download.${p.id}.${f.key}.label`)

  return (
    <section className="section" id="download">
      <div className="container">
        <SectionHead eyebrow={t('download.eyebrow')} title={t('download.title')} sub={t('download.sub')} />

        <Reveal className="dl-hero">
          <div>
            <span className="tag tag--good">{t('download.detected', { os: current.name })}</span>
            <h3>{t('download.for', { os: current.name })}</h3>
            <p>{t(`download.${current.id}.req`)}</p>
          </div>
          <a className="btn btn--primary btn--lg" href={`${DL}/${main.file}`}>
            <LuDownload size={20} aria-hidden="true" /> {t('download.button', { file: label(current, main) })}
          </a>
        </Reveal>

        <div className="osgrid">
          {PLATFORMS.map((p, i) => (
            <Reveal as="article" key={p.id} className={`os ${p.id === os ? 'os--on' : ''}`} delay={i * 0.1}>
              <div className="os__head">
                <span className="os__glyph"><p.Glyph size={26} aria-hidden="true" /></span>
                <div>
                  <h3>{p.name}</h3>
                  <small>{t(`download.${p.id}.req`)}</small>
                </div>
              </div>
              <ul className="os__files">
                {p.files.map((f) => (
                  <li key={f.file}>
                    <a href={`${DL}/${f.file}`}>
                      <span>
                        <b>{label(p, f)}</b>
                        <small>{t(`download.${p.id}.${f.key}.hint`)}</small>
                      </span>
                      <span className="os__dl"><LuDownload size={18} aria-hidden="true" /></span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="os__note">{t(`download.${p.id}.note`)}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="repo-bar">
          <div>
            <b>{t('download.repo_title')}</b>
            <span>{t('download.repo_text')}</span>
          </div>
          <div className="repo-bar__actions">
            <a className="btn btn--ghost" href={REPO} target="_blank" rel="noreferrer">
              <GithubIcon /> {t('download.repo_github')}
            </a>
            <a className="btn btn--ghost" href={`${REPO}/archive/refs/heads/master.zip`}>
              <LuDownload size={18} aria-hidden="true" /> {t('download.repo_zip')}
            </a>
            <a className="btn btn--ghost" href={`${REPO}/releases`} target="_blank" rel="noreferrer">
              {t('download.repo_releases')}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Security() {
  const { t } = useTranslation()
  const items = t('security.items', { returnObjects: true })
  return (
    <section className="section">
      <div className="container">
        <SectionHead eyebrow={t('security.eyebrow')} title={t('security.title')} />
        <div className="grid3">
          {items.map((it, i) => (
            <Reveal className="fcard" key={it.title} delay={i * 0.1}>
              <h3>{it.title}</h3>
              <p>
                <Rich k={`security.items.${i}.text`} />
              </p>
            </Reveal>
          ))}
        </div>
        <Reveal className="note note--info">
          <b>{t('security.telemetry_title')}</b> {t('security.telemetry_text')}
        </Reveal>
      </div>
    </section>
  )
}

function OpenSource() {
  const { t } = useTranslation()
  return (
    <section className="section section--cta" id="opensource">
      <Reveal className="container cta">
        <motion.img
          src="./icon.svg"
          alt=""
          width="72"
          height="72"
          whileHover={{ rotate: 8, scale: 1.08 }}
          transition={{ type: 'spring', stiffness: 300 }}
        />
        <h2>{t('oss.title')}</h2>
        <p>{t('oss.text')}</p>
        <div className="hero__cta hero__cta--center">
          <a className="btn btn--primary" href={REPO} target="_blank" rel="noreferrer">
            <GithubIcon /> {t('oss.repo')}
          </a>
          <a className="btn btn--ghost" href={`${REPO}/issues`} target="_blank" rel="noreferrer">
            {t('oss.issues')}
          </a>
        </div>
        <ul className="contrib">
          {t('oss.contrib', { returnObjects: true }).map((c, i) => {
            const Icon = CONTRIB_ICONS[i]
            return (
              <li key={c}>
                <Icon size={16} aria-hidden="true" /> {c}
              </li>
            )
          })}
        </ul>
      </Reveal>
    </section>
  )
}

function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span className="brand brand--sm">
          <img src="./icon.svg" alt="" width="22" height="22" /> AWS Profile Manager
        </span>
        <span>{t('footer.disclaimer')}</span>
        <a href={REPO} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="starfield" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <Splash />
      <Nav />
      <main>
        <Hero />
        <Features />
        <How />
        <Terminal />
        <Downloads />
        <Security />
        <OpenSource />
      </main>
      <Footer />
    </MotionConfig>
  )
}
