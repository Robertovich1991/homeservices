import { useState, type FormEvent } from 'react'
import { api } from '../api/endpoints'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { Button, Card, FormError, PageHeader, TextField, focusRing } from '../components/ui'
import { useAuth } from '../context/auth'
import { useLanguage } from '../context/language'
import { roleLabelKey } from '../lib/roles'
import { useAdminMutation } from './admin/useAdminMutation'

const SUPPORT_EMAIL = 'support@homeservices.dispatch'
const SUPPORT_PHONE_DISPLAY = '+374 10 555 010'
const SUPPORT_PHONE_TEL = '+37410555010'

const CompanySection = () => {
  const { t } = useLanguage()
  const { user, refreshUser } = useAuth()
  const current = user?.company?.name ?? ''
  const [name, setName] = useState(current)
  const [localError, setLocalError] = useState<string | null>(null)

  const save = useAdminMutation(() => api.updateCompany({ name: name.trim() }), {
    successMessage: t('common.saved'),
    onDone: () => void refreshUser(),
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) {
      setLocalError(t('error.fieldRequired', { field: t('settings.companyName') }))
      return
    }
    setLocalError(null)
    if (name.trim() !== current) save.mutate(undefined)
  }

  return (
    <section className="mb-8" aria-labelledby="company-heading">
      <h2 id="company-heading" className="mb-3 text-lg font-extrabold">
        {t('settings.company')}
      </h2>
      <Card className="p-4">
        {user?.isOwner ? (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <TextField
              label={t('settings.companyName')}
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
            />
            <FormError message={localError ?? save.error} />
            <Button type="submit" busy={save.isPending} className="self-start">
              {t('common.save')}
            </Button>
          </form>
        ) : (
          <div>
            <p className="font-bold">{current}</p>
            <p className="text-sm text-muted">{t('settings.companyOwnerOnly')}</p>
          </div>
        )}
      </Card>
    </section>
  )
}

const SettingsPage = () => {
  const { t } = useLanguage()
  const { user, logout } = useAuth()

  return (
    <div className="max-w-xl">
      <PageHeader title={t('settings.title')} />
      <section className="mb-8" aria-labelledby="language-heading">
        <h2 id="language-heading" className="text-lg font-extrabold">
          {t('settings.language')}
        </h2>
        <p className="mb-3 text-sm text-muted">{t('settings.languageHint')}</p>
        <LanguageSwitcher />
      </section>
      <section className="mb-8" aria-labelledby="account-heading">
        <h2 id="account-heading" className="mb-3 text-lg font-extrabold">
          {t('settings.account')}
        </h2>
        <Card className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="font-bold">{user?.name}</p>
            <p className="text-sm text-muted">
              {user?.username} · {user ? t(roleLabelKey(user)) : null}
            </p>
          </div>
          <Button variant="secondary" onClick={logout}>
            {t('auth.logout')}
          </Button>
        </Card>
      </section>
      <CompanySection />
      <section aria-labelledby="support-heading">
        <h2 id="support-heading" className="text-lg font-extrabold">
          {t('settings.support')}
        </h2>
        <p className="mb-3 text-sm text-muted">{t('settings.supportBody')}</p>
        <Card className="px-4">
          <dl>
            <div className="border-b border-line py-3">
              <dt className="text-xs text-muted">{t('settings.email')}</dt>
              <dd>
                <a className={`font-semibold text-primary hover:underline ${focusRing}`} href={`mailto:${SUPPORT_EMAIL}`}>
                  {SUPPORT_EMAIL}
                </a>
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-xs text-muted">{t('settings.phone')}</dt>
              <dd>
                <a className={`font-semibold text-primary hover:underline ${focusRing}`} href={`tel:${SUPPORT_PHONE_TEL}`}>
                  {SUPPORT_PHONE_DISPLAY}
                </a>
              </dd>
            </div>
          </dl>
        </Card>
      </section>
    </div>
  )
}

export default SettingsPage
