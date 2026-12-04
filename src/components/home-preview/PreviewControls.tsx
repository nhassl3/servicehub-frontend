import i18n from 'i18next'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import en from '../../i18n/locales/en/homePreview.json'
import ru from '../../i18n/locales/ru/homePreview.json'

i18n.addResourceBundle('en', 'homePreview', en)
i18n.addResourceBundle('ru', 'homePreview', ru)

export function LanguageSwitch() {
  const { t, i18n } = useTranslation('homePreview')
  return (
    <div className="pv-lang" role="group" aria-label={t('nav.language')}>
      {(['ru', 'en'] as const).map(language => (
        <button key={language} type="button" lang={language} aria-label={language === 'ru' ? 'Русский' : 'English'}
          aria-pressed={i18n.resolvedLanguage === language} onClick={() => void i18n.changeLanguage(language)}>
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function PreviewBrand({ to = '#preview-top', onClick }: { to?: string; onClick?: () => void }) {
  const brand = (
    <>
      <img src="/servicehub.svg" alt="" width="26" height="26" />
      <span>Service<span className="pv-brand__highlight">Hub</span></span>
    </>
  )
  return to.startsWith('#')
    ? <a className="pv-brand" href={to} onClick={onClick}>{brand}</a>
    : <Link className="pv-brand" to={to} onClick={onClick}>{brand}</Link>
}
