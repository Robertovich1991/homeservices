import type { User } from '../api/types'
import type { TranslationKey } from '../i18n'

/** The owner is an admin with extra protection, so they get their own label. */
export const roleLabelKey = (user: Pick<User, 'role' | 'isOwner'>): TranslationKey =>
  user.isOwner ? 'role.owner' : `role.${user.role}`
