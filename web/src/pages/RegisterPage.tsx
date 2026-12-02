import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Button, FormError, TextField } from '../components/ui'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { useAuth } from '../context/auth'
import { useLanguage } from '../context/language'
import { errorText } from '../i18n'

const RegisterPage = () => {
  const { user, ready, register } = useAuth()
  const { t } = useLanguage()
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (ready && user) return <Navigate to="/board" replace />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim() || !username.trim() || !password) {
      setError(t('register.missingBody'))
      return
    }
    if (password !== confirm) {
      setError(t('register.passwordMismatch'))
      return
    }
    setBusy(true)
    setError(null)
    try {
      await register({
        username: username.trim(),
        name: name.trim(),
        password,
      })
    } catch (caught) {
      setError(errorText(t, caught))
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex justify-end">
          <LanguageSwitcher compact />
        </div>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <p className="text-xs font-bold tracking-wider text-muted uppercase">{t('register.kicker')}</p>
            <h1 className="text-3xl font-extrabold text-primary">{t('register.title')}</h1>
            <p className="mt-2 text-sm text-muted">{t('register.subtitle')}</p>
          </div>
          <TextField
            label={t('register.name')}
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            autoFocus
            required
          />
          <TextField
            label={t('register.username')}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            hint={t('register.usernameHint')}
            required
          />
          <TextField
            label={t('register.password')}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            hint={t('register.passwordHint')}
            required
          />
          <TextField
            label={t('register.confirm')}
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            required
          />
          <FormError message={error} />
          <Button type="submit" busy={busy} className="w-full py-3">
            {t('register.submit')}
          </Button>
          <p className="text-center text-sm text-muted">
            {t('register.haveAccount')}{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              {t('register.signIn')}
            </Link>
          </p>
        </form>
      </div>
    </main>
  )
}

export default RegisterPage
