import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import es from './locales/es.json'
import en from './locales/en.json'

export const LANGUAGES = ['es', 'en']

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { es: { translation: es }, en: { translation: en } },
    fallbackLng: 'es',
    supportedLngs: LANGUAGES,
    nonExplicitSupportedLngs: true, // es-MX, en-US, etc.
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'apm-lang',
      caches: ['localStorage'],
    },
  })

const sync = (lng) => {
  const lang = (lng || 'es').slice(0, 2)
  document.documentElement.lang = lang
  document.title = i18n.t('meta.title')
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('meta.description'))
}
i18n.on('languageChanged', sync)
sync(i18n.language)

export default i18n
