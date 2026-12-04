import { useTranslation } from 'react-i18next'
import { RegisterForm } from '../components/auth/RegisterForm'
import './AuthPage.css'

export function RegisterPage() {
  const { t } = useTranslation()
  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <h1 className="auth-title">{t('register.title')}</h1>
          <p className="text-muted">{t('register.subtitle')}</p>
        </div>
        <RegisterForm />
      </div>
    </div>
  )
}
