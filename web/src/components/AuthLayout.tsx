import type { ReactNode } from 'react'
import { useLanguage } from '../context/language'
import { BrandMark, ToolsBanner, ToolsScene } from './art'
import LanguageSwitcher from './LanguageSwitcher'

/** Shared frame for sign-in and registration: an illustrated panel next to the form. */
const AuthLayout = ({ children }: { children: ReactNode }) => {
  const { t } = useLanguage()

  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[1.1fr_1fr]">
      <aside
        aria-hidden
        className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-primary-dark via-primary to-primary p-10 text-white lg:flex"
      >
        <div className="flex items-center gap-3">
          <BrandMark className="size-11 shrink-0 drop-shadow-sm" />
          <span className="text-xl font-extrabold">{t('app.title')}</span>
        </div>
        <ToolsScene className="mx-auto my-6 w-full max-w-xl" />
        <p className="max-w-md text-lg font-semibold text-white/90">{t('auth.tagline')}</p>
      </aside>

      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div aria-hidden className="mb-4 aspect-[384/112] overflow-hidden rounded-2xl bg-linear-to-br from-primary-dark to-primary lg:hidden">
            <ToolsBanner className="size-full" />
          </div>
          <div className="mb-4 flex justify-end">
            <LanguageSwitcher compact />
          </div>
          {children}
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
