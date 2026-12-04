import { useTranslation } from 'react-i18next'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AuthCallbackPage() {
  const { t } = useTranslation()
  const { isLoading, isAuthenticated } = useAuth()

  if (isLoading) return <p role="status">{t('login.signingIn')}</p>
  if (isAuthenticated) return <Navigate to="/" replace />

  return (
    <div>
      <p role="alert">{t('login.oauthFailed')}</p>
      <Link to="/login">{t('login.signIn')}</Link>
    </div>
  )
}
