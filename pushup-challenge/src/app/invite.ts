const KEY = 'puc:invite'

/** An invite opened before signing in, picked up again right after onboarding. */
export const pendingInvite = {
  get: () => localStorage.getItem(KEY),
  set: (code: string) => localStorage.setItem(KEY, code),
  clear: () => localStorage.removeItem(KEY),
}
