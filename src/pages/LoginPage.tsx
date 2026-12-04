import { useTranslation } from 'react-i18next'
import { LoginForm } from '../components/auth/LoginForm'
import './AuthPage.css'

export function LoginPage() {
  const { t } = useTranslation()
  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <h1 className="auth-title">{t('login.title')}</h1>
          <p className="text-muted">{t('login.subtitle')}</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
