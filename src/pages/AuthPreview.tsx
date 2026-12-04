import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { LoginForm } from '../components/auth/LoginForm'
import { RegisterForm } from '../components/auth/RegisterForm'
import { HeroSky } from '../components/home-preview/HeroSky'
import { ParticleArt } from '../components/home-preview/ParticleArt'
import { LanguageSwitch, PreviewBrand } from '../components/home-preview/PreviewControls'
import './HomePreview.css'
import './AuthPreview.css'

export function AuthPreview({ mode }: { mode: 'login' | 'register' }) {
  const { t, i18n } = useTranslation('homePreview')
  const heading = useRef<HTMLHeadingElement>(null)
  const previousMode = useRef(mode)
  const registering = mode === 'register'

  useEffect(() => {
    if (previousMode.current !== mode) heading.current?.focus({ preventScroll: true })
    previousMode.current = mode
  }, [mode])

  return (
    <div className="pv pv-auth" data-mode={mode} lang={i18n.resolvedLanguage}>
      <header className="pv-auth__bar pv-shell">
        <PreviewBrand to="/preview/2.0" />
        <LanguageSwitch />
      </header>

      <main className="pv-auth__layout pv-shell">
        <aside className="pv-auth__welcome">
          <div className="pv-auth__scene" key={mode}>
            {registering ? <ParticleArt shape="hub" /> : <HeroSky />}
            <p>{t(registering ? 'auth.welcome' : 'auth.welcomeBack')}</p>
          </div>
        </aside>
        <div className="pv-auth__body">
          <div key={mode} className="pv-auth__form">
            <h1 ref={heading} tabIndex={-1}>{t(registering ? 'auth.registerTitle' : 'auth.loginTitle')}</h1>
            {registering
              ? <RegisterForm loginUrl="/preview/2.0/login" autoFocus={false} />
              : <LoginForm registerUrl="/preview/2.0/register" autoFocus={false} />}
          </div>
        </div>
      </main>
    </div>
  )
}
